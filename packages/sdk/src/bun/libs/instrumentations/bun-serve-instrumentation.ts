import { context, propagation, ROOT_CONTEXT, SpanKind, trace } from "@opentelemetry/api";
import { InstrumentationBase, type InstrumentationConfig } from "@opentelemetry/instrumentation";
import {
  ATTR_CLIENT_ADDRESS,
  ATTR_HTTP_REQUEST_METHOD,
  ATTR_HTTP_ROUTE,
  ATTR_SERVER_PORT,
  ATTR_USER_AGENT_ORIGINAL,
} from "@opentelemetry/semantic-conventions";

import {
  buildExceptionAttributes,
  compactAttributes,
  isThenable,
  isWrapped,
  SDK_VERSION,
  unwrapProperty,
  wrapProperty,
} from "../../../core";
import { failSpan } from "../../../server";
import type { BunServer, ServeHandler, ServeOptions } from "../../types";
import { getBun } from "../runtime";
import { BUN_SERVE_INSTRUMENTATION, DISPATCHED_KEY, HEADERS_GETTER } from "./constants";
import { endServerSpan } from "./end-server-span";
import { toUrlAttributes } from "./to-url-attributes";
import type { FailedRequest } from "./types";

const isServeHandler = (value: unknown): value is ServeHandler => typeof value === "function";

const isMethodMap = (value: unknown): value is Record<string, unknown> => {
  return (
    typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype
  );
};

interface TraceHandlerParams {
  handler: ServeHandler;
  handlesErrors: boolean;
  route: string | undefined;
}

interface TraceRouteParams {
  handlesErrors: boolean;
  path: string;
  route: unknown;
}

export class BunServeInstrumentation extends InstrumentationBase {
  private readonly failedRequests = new WeakMap<object, FailedRequest[]>();

  constructor(config: InstrumentationConfig = {}) {
    super(BUN_SERVE_INSTRUMENTATION, SDK_VERSION, config);
  }

  protected init(): void {}

  private traceErrorHandler(onError: NonNullable<ServeOptions["error"]>): ServeOptions["error"] {
    const { failedRequests } = this;

    return function (error) {
      const request = failedRequests.get(error)?.shift();

      if (!request) {
        return onError.call(this, error);
      }

      const fail = (thrown: unknown) => {
        failSpan({ error: thrown, handled: false, span: request.span });
        throw thrown;
      };

      return context.with(request.context, () => {
        try {
          const response = onError.call(this, error);
          return isThenable(response) ? response.then(request.end, fail) : request.end(response);
        } catch (thrown) {
          return fail(thrown);
        }
      });
    };
  }

  private traceHandler({ handler, handlesErrors, route }: TraceHandlerParams): ServeHandler {
    const getTracer = () => this.tracer;
    const { failedRequests } = this;

    return function (...args) {
      const [request] = args;
      const awaitsErrorHandler =
        handlesErrors && context.active().getValue(DISPATCHED_KEY) !== true;
      const parent = propagation.extract(ROOT_CONTEXT, request.headers, HEADERS_GETTER);
      const url = new URL(request.url);
      const span = getTracer().startSpan(
        route ? `${request.method} ${route}` : request.method,
        {
          attributes: compactAttributes({
            ...toUrlAttributes(url),
            [ATTR_CLIENT_ADDRESS]: this.requestIP(request)?.address,
            [ATTR_HTTP_REQUEST_METHOD]: request.method,
            [ATTR_HTTP_ROUTE]: route,
            [ATTR_SERVER_PORT]: url.port ? Number(url.port) : undefined,
            [ATTR_USER_AGENT_ORIGINAL]: request.headers.get("user-agent"),
          }),
          kind: SpanKind.SERVER,
        },
        parent,
      );
      const end = (response: unknown) => endServerSpan({ response, span });
      const active = trace.setSpan(parent, span);
      const fail = (error: unknown) => {
        if (awaitsErrorHandler && typeof error === "object" && error !== null) {
          span.addEvent("exception", buildExceptionAttributes({ error, handled: false }));
          failedRequests.set(error, [
            ...(failedRequests.get(error) ?? []),
            { context: active, end, span },
          ]);
        } else {
          failSpan({ error, handled: false, span });
        }

        throw error;
      };

      return context.with(active, () => {
        try {
          const result = handler.apply(this, args);
          return isThenable(result) ? result.then(end, fail) : end(result);
        } catch (error) {
          return fail(error);
        }
      });
    };
  }

  private traceOptions(options: ServeOptions): ServeOptions {
    const handlesErrors = options.error !== undefined;

    return Object.create(options, {
      ...(options.error && {
        error: { enumerable: true, value: this.traceErrorHandler(options.error) },
      }),
      ...(options.fetch && {
        fetch: {
          enumerable: true,
          value: this.traceHandler({ handler: options.fetch, handlesErrors, route: undefined }),
        },
      }),
      ...(options.routes &&
        !Array.isArray(options.routes) && {
          routes: {
            enumerable: true,
            value: Object.fromEntries(
              Object.entries(options.routes).map(([path, route]) => {
                return [path, this.traceRoute({ handlesErrors, path, route })];
              }),
            ),
          },
        }),
    });
  }

  private traceRoute({ handlesErrors, path, route }: TraceRouteParams): unknown {
    if (isServeHandler(route)) {
      return this.traceHandler({ handler: route, handlesErrors, route: path });
    }

    if (!isMethodMap(route)) {
      return route;
    }

    return Object.fromEntries(
      Object.entries(route).map(([method, value]) => {
        return [
          method,
          isServeHandler(value)
            ? this.traceHandler({ handler: value, handlesErrors, route: path })
            : value,
        ];
      }),
    );
  }

  private traceServer(server: BunServer): BunServer {
    if (!isWrapped(server.fetch)) {
      wrapProperty({
        name: "fetch",
        target: server,
        wrapper: (fetch) => (request) => {
          return context.with(context.active().setValue(DISPATCHED_KEY, true), () => {
            return fetch.call(server, request);
          });
        },
      });
    }

    if (!isWrapped(server.reload)) {
      wrapProperty({
        name: "reload",
        target: server,
        wrapper: (reload) => (options) => reload.call(server, this.traceOptions(options)),
      });
    }

    return server;
  }

  override disable(): void {
    if (!this.isEnabled()) {
      return;
    }

    super.disable();
    unwrapProperty({ name: "serve", target: getBun() });
  }

  override enable(): void {
    if (this.isEnabled()) {
      return;
    }

    super.enable();
    const bun = getBun();
    wrapProperty({
      name: "serve",
      target: bun,
      wrapper: (original) => {
        return (options) => this.traceServer(original.call(bun, this.traceOptions(options)));
      },
    });
  }
}
