import { type Span, SpanStatusCode } from "@opentelemetry/api";

import { buildExceptionAttributes, type CaptureContext } from "../../../core";

export interface FailSpanParams extends Pick<CaptureContext, "handled"> {
  error: unknown;
  span: Span;
}

export const failSpan = ({ span, ...exception }: FailSpanParams): void => {
  span.addEvent("exception", buildExceptionAttributes(exception));
  span.setStatus({ code: SpanStatusCode.ERROR });
  span.end();
};
