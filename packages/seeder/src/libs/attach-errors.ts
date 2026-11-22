import { ATTR_ERROR_TYPE, ATTR_HTTP_RESPONSE_STATUS_CODE } from "@openperf/shared/attributes";
import { group } from "radashi";

import { createCaptureLog } from "./create-capture-log";
import { createExceptionAttributes } from "./create-exception-attributes";
import { raisesOnSpan } from "./raises-on-span";
import type { ErrorOccurrence, LogDraft, Scenario, SpanDraft, TrafficSample } from "./types";

interface AttachedErrors {
  logs: LogDraft[];
  samples: TrafficSample[];
  spans: SpanDraft[];
  thrown: ErrorOccurrence[];
}

interface AttachErrorsParams {
  occurrences: readonly ErrorOccurrence[];
  samples: readonly TrafficSample[];
  scenario: Scenario;
  spans: readonly SpanDraft[];
}

const toKey = (traceId: string, spanId: null | string) => `${traceId}:${spanId ?? ""}`;

const failsItsSpan = (occurrence: ErrorOccurrence) =>
  occurrence.sample !== null && raisesOnSpan(occurrence.definition);

export const attachErrors = (params: AttachErrorsParams): AttachedErrors => {
  const failures = params.occurrences.filter((occurrence) => failsItsSpan(occurrence));

  const thrown = group(failures, (occurrence) =>
    toKey(occurrence.sample?.traceId ?? "", occurrence.sample?.rootSpanId ?? null),
  );

  const failedRoots = params.spans.filter((span) => thrown[toKey(span.traceId, span.spanId)]);

  const callers = new Set(
    failedRoots.flatMap((span) =>
      span.parentSpanId ? [toKey(span.traceId, span.parentSpanId)] : [],
    ),
  );

  return {
    thrown: failures,
    spans: params.spans.map((span) => {
      const occurrences = thrown[toKey(span.traceId, span.spanId)];

      if (occurrences?.[0]) {
        return {
          ...span,
          status: "error",
          statusMessage: `${occurrences[0].definition.type}: ${occurrences[0].message}`,
          attributes: { ...span.attributes, [ATTR_HTTP_RESPONSE_STATUS_CODE]: 500 },
          events: [
            ...span.events,
            ...occurrences.map((occurrence) => ({
              name: "exception",
              atMs: occurrence.atMs,
              attributes: createExceptionAttributes({ occurrence, scenario: params.scenario }),
            })),
          ],
        };
      }

      return callers.has(toKey(span.traceId, span.spanId))
        ? {
            ...span,
            status: "error",
            attributes: {
              ...span.attributes,
              [ATTR_HTTP_RESPONSE_STATUS_CODE]: 500,
              [ATTR_ERROR_TYPE]: "500",
            },
          }
        : span;
    }),
    samples: params.samples.map((sample) =>
      thrown[toKey(sample.traceId, sample.rootSpanId)]
        ? { ...sample, ok: false, status: 500 }
        : sample,
    ),
    logs: params.occurrences
      .filter((occurrence) => !failsItsSpan(occurrence))
      .map((occurrence) => createCaptureLog({ occurrence, scenario: params.scenario })),
  };
};
