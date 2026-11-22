import type { Span } from "@opentelemetry/api";

import { setResponseStatus } from "./set-response-status";
import { traceEventStream } from "./trace-event-stream";

export interface EndServerSpanParams {
  response: unknown;
  span: Span;
}

export const endServerSpan = ({ response, span }: EndServerSpanParams): unknown => {
  if (response instanceof Response) {
    setResponseStatus({ errorStatus: 500, span, status: response.status });

    if (response.body && response.headers.get("content-type")?.startsWith("text/event-stream")) {
      return traceEventStream({ body: response.body, response, span });
    }
  }

  span.end();
  return response;
};
