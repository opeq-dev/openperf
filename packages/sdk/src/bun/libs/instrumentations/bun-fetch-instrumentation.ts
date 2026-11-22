import { context, propagation, SpanKind, trace } from "@opentelemetry/api";
import { isTracingSuppressed } from "@opentelemetry/core";
import { InstrumentationBase, type InstrumentationConfig } from "@opentelemetry/instrumentation";
import {
  ATTR_HTTP_REQUEST_METHOD,
  ATTR_SERVER_PORT,
  ATTR_URL_FULL,
  ATTR_USER_AGENT_ORIGINAL,
} from "@opentelemetry/semantic-conventions";

import { compactAttributes, SDK_VERSION, unwrapProperty, wrapProperty } from "../../../core";
import { failSpan } from "../../../server";
import { BUN_FETCH_INSTRUMENTATION, DEFAULT_PORTS } from "./constants";
import { setResponseStatus } from "./set-response-status";
import { toUrlAttributes } from "./to-url-attributes";

interface TraceFetchParams {
  init: RequestInit | undefined;
  input: RequestInfo | URL;
  original: typeof fetch;
}

export class BunFetchInstrumentation extends InstrumentationBase {
  constructor(config: InstrumentationConfig = {}) {
    super(BUN_FETCH_INSTRUMENTATION, SDK_VERSION, config);
  }

  protected init(): void {}

  private traceFetch({ init, input, original }: TraceFetchParams): Promise<Response> {
    const request = input instanceof Request ? input : undefined;
    const url = URL.parse(input instanceof Request ? input.url : input);

    if (!url || isTracingSuppressed(context.active())) {
      return original(input, init);
    }

    if (init instanceof Request) {
      return init.bodyUsed
        ? original(input, init)
        : this.traceFetch({ init: undefined, input: new Request(input, init), original });
    }

    const method = (init?.method ?? request?.method ?? "GET").toUpperCase();
    const headers = new Headers(init?.headers ?? request?.headers);
    const span = this.tracer.startSpan(method, {
      attributes: compactAttributes({
        ...toUrlAttributes(url),
        [ATTR_HTTP_REQUEST_METHOD]: method,
        [ATTR_SERVER_PORT]: url.port ? Number(url.port) : DEFAULT_PORTS[url.protocol],
        [ATTR_URL_FULL]: url.href,
        [ATTR_USER_AGENT_ORIGINAL]: headers.get("user-agent"),
      }),
      kind: SpanKind.CLIENT,
    });
    const propagated: Record<string, string> = {};
    propagation.inject(trace.setSpan(context.active(), span), propagated);
    Object.entries(propagated).forEach(([key, value]) => headers.set(key, value));

    return original(input, { ...init, headers }).then(
      (response) => {
        setResponseStatus({ errorStatus: 400, span, status: response.status });
        span.end();
        return response;
      },
      (error: unknown) => {
        failSpan({ error, span });
        throw error;
      },
    );
  }

  override disable(): void {
    if (!this.isEnabled()) {
      return;
    }

    super.disable();
    unwrapProperty({ name: "fetch", target: globalThis });
  }

  override enable(): void {
    if (this.isEnabled()) {
      return;
    }

    super.enable();
    wrapProperty({
      name: "fetch",
      target: globalThis,
      wrapper: (original) => {
        return Object.assign((input: RequestInfo | URL, init?: RequestInit) => {
          try {
            return this.traceFetch({ init, input, original });
          } catch {
            return original(input, init);
          }
        }, original);
      },
    });
  }
}
