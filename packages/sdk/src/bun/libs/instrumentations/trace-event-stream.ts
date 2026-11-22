import type { Span } from "@opentelemetry/api";

import { failSpan } from "../../../server";

export interface TraceEventStreamParams {
  body: ReadableStream<Uint8Array>;
  response: Response;
  span: Span;
}

export const traceEventStream = ({ body, response, span }: TraceEventStreamParams): Response => {
  const reader = body.getReader();

  return new Response(
    new ReadableStream({
      cancel: async (reason) => {
        span.end();
        await reader.cancel(reason);
      },
      pull: async (controller) => {
        try {
          const chunk = await reader.read();

          if (chunk.done) {
            controller.close();
            span.end();
            return;
          }

          controller.enqueue(chunk.value);
        } catch (error) {
          failSpan({ error, handled: false, span });
          controller.error(error);
        }
      },
    }),
    response,
  );
};
