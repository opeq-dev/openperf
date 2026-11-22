import { INSTRUMENTATION_SCOPE, SDK_VERSION } from "../../../core";
import { SPAN_KIND_CODES, SPAN_STATUS_ERROR } from "../../constants";
import type { SpanRecord } from "../../types";
import { toOtlpAttributes } from "./to-otlp-attributes";
import { toUnixNanos } from "./to-unix-nanos";
import type { OtlpKeyValue } from "./types";

export interface EncodeTracesParams {
  resource: OtlpKeyValue[];
  spans: SpanRecord[];
}

export const encodeTraces = ({ resource, spans }: EncodeTracesParams): string => {
  return JSON.stringify({
    resourceSpans: [
      {
        resource: { attributes: resource },
        scopeSpans: [
          {
            scope: { name: INSTRUMENTATION_SCOPE, version: SDK_VERSION },
            spans: spans.map((span) => {
              return {
                attributes: toOtlpAttributes(span.attributes),
                endTimeUnixNano: toUnixNanos(span.endTimeMs),
                events: span.events.map((event) => {
                  return {
                    attributes: toOtlpAttributes(event.attributes),
                    name: event.name,
                    timeUnixNano: toUnixNanos(event.timeMs),
                  };
                }),
                kind: SPAN_KIND_CODES[span.kind],
                name: span.name,
                parentSpanId: span.parentSpanId,
                spanId: span.spanId,
                startTimeUnixNano: toUnixNanos(span.startTimeMs),
                status: span.failed ? { code: SPAN_STATUS_ERROR } : {},
                traceId: span.traceId,
              };
            }),
          },
        ],
      },
    ],
  });
};
