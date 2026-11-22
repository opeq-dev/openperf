import {
  ATTR_EXCEPTION_MESSAGE,
  ATTR_HTTP_REQUEST_METHOD,
  ATTR_HTTP_ROUTE,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";
import { context, type Logger, SeverityNumber, type Tracer } from "@opentelemetry/api";
import { getRPCMetadata } from "@opentelemetry/core";

import {
  type Breadcrumb,
  buildExceptionAttributes,
  type CaptureContext,
  type Client,
  compactAttributes,
  type Primitive,
  runInSpan,
  type Span,
  type StartSpanOptions,
  type User,
} from "../../../core";
import type { ScopeStore } from "../scope";
import { failSpan } from "../spans";

export interface ServerClientParams {
  logger: Logger;
  processors: { forceFlush(): Promise<void> }[];
  scopes: ScopeStore;
  tracer: Tracer;
}

export class ServerClient implements Client {
  private capturedCount = 0;

  constructor(private readonly params: ServerClientParams) {}

  addBreadcrumb(breadcrumb: Breadcrumb): void {
    this.params.scopes.getActive().addBreadcrumb(breadcrumb);
  }

  captureException(error: unknown, captureContext: CaptureContext): void {
    const scope = this.params.scopes.getActive();
    const root = this.params.scopes.getActiveRoot();
    const route = getRPCMetadata(context.active())?.route ?? root?.attributes[ATTR_HTTP_ROUTE];
    const breadcrumbs = scope.getBreadcrumbs();
    this.capturedCount += 1;
    const attributes = {
      ...scope.getAttributes(),
      ...compactAttributes({
        [ATTR_HTTP_REQUEST_METHOD]: root?.attributes[ATTR_HTTP_REQUEST_METHOD],
        [ATTR_HTTP_ROUTE]: route,
        [OPENPERF_ATTR.transaction]: route ? undefined : root?.name,
      }),
      ...buildExceptionAttributes({ error, ...captureContext }),
    };

    this.params.logger.emit({
      attributes: {
        ...attributes,
        ...(breadcrumbs.length > 0 && { [OPENPERF_ATTR.breadcrumbs]: breadcrumbs }),
      },
      body: attributes[ATTR_EXCEPTION_MESSAGE] ?? "Error",
      context: context.active(),
      severityNumber:
        captureContext.handled === false ? SeverityNumber.FATAL : SeverityNumber.ERROR,
    });
  }

  async flush(): Promise<void> {
    await Promise.allSettled(this.params.processors.map((processor) => processor.forceFlush()));
  }

  getCapturedCount(): number {
    return this.capturedCount;
  }

  setTag(key: string, value: Primitive): void {
    this.params.scopes.getActive().setTag(key, value);
  }

  setUser(user: null | User): void {
    this.params.scopes.getActive().setUser(user);
  }

  startSpan<T>(options: StartSpanOptions, callback: (span: Span) => PromiseLike<T>): Promise<T>;
  startSpan<T>(options: StartSpanOptions, callback: (span: Span) => T): T;
  startSpan(
    { attributes, name, op }: StartSpanOptions,
    callback: (span: Span) => unknown,
  ): unknown {
    return this.params.tracer.startActiveSpan(
      name,
      { attributes: compactAttributes({ ...attributes, [OPENPERF_ATTR.op]: op }) },
      (span) => {
        return runInSpan({
          callback: () => callback(span),
          end: () => span.end(),
          fail: (error) => failSpan({ error, span }),
        });
      },
    );
  }
}
