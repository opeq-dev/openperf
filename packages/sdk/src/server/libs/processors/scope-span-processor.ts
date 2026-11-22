import type { Context } from "@opentelemetry/api";
import type { Span, SpanProcessor } from "@opentelemetry/sdk-trace";

import { buildExceptionAttributes } from "../../../core";
import type { ScopeStore } from "../scope";

export class ScopeSpanProcessor implements SpanProcessor {
  constructor(private readonly scopes: ScopeStore) {}

  async forceFlush(): Promise<void> {}

  onEnd(): void {}

  onEnding(span: Span): void {
    span.setAttributes(
      Object.fromEntries(
        Object.entries(this.scopes.getAttributes(span)).filter(
          ([key]) => !(key in span.attributes),
        ),
      ),
    );
  }

  onStart(span: Span, parentContext: Context): void {
    this.scopes.attach(span, parentContext);
    span.recordException = (exception, time) => {
      span.addEvent("exception", buildExceptionAttributes({ error: exception }), time);
    };
  }

  async shutdown(): Promise<void> {}
}
