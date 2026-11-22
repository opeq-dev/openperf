import type { Context, Span } from "@opentelemetry/api";

export interface FailedRequest {
  context: Context;
  end: (response: unknown) => unknown;
  span: Span;
}
