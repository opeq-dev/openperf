import type { NormalizedSpan } from "@openperf/server/otlp";
import {
  ATTR_EXCEPTION_TYPE,
  ATTR_SERVICE_VERSION,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";
import { counting, group, mapify, sift } from "radashi";
import { decodeTime, isValid } from "ulid";

import type { NormalizedBatch } from "./ingest";

const TRACE_ID = /^[\da-f]{32}$/u;
const SPAN_ID = /^[\da-f]{16}$/u;

const toSpanKey = (traceId: null | string, spanId: null | string) =>
  `${traceId ?? ""}:${spanId ?? ""}`;

const isOutside = (timestamp: string, span: NormalizedSpan) =>
  timestamp < span.startTime || timestamp > span.endTime;

const rules: {
  check: (batch: NormalizedBatch, spans: ReadonlyMap<string, NormalizedSpan>) => string[];
  rule: string;
}[] = [
  {
    rule: "R1",
    check: (batch, spans) => [
      ...batch.spans
        .filter(
          (span) => span.parentSpanId && !spans.has(toSpanKey(span.traceId, span.parentSpanId)),
        )
        .map((span) => `span ${span.spanId} points to a missing parent ${span.parentSpanId ?? ""}`),
      ...Object.entries(group(batch.spans, (span) => span.traceId))
        .filter(
          ([, members = []]) => members.filter((span) => span.parentSpanId === null).length !== 1,
        )
        .map(([traceId]) => `trace ${traceId} has no single root`),
    ],
  },
  {
    rule: "R2",
    check: (batch, spans) =>
      batch.spans.flatMap((span) => {
        const parent = spans.get(toSpanKey(span.traceId, span.parentSpanId));
        const nested =
          !parent ||
          (span.startTime >= parent.startTime &&
            (span.kind === "consumer" || span.endTime <= parent.endTime));

        return nested ? [] : [`span ${span.spanId} leaves its parent ${parent.spanId}`];
      }),
  },
  {
    rule: "R4",
    check: (batch, spans) => {
      const raised = new Set(
        batch.errors.map((error) => `${toSpanKey(error.traceId, error.spanId)}:${error.type}`),
      );
      const copies = counting(
        batch.errors.filter((error) => error.traceId && error.spanId),
        (error) =>
          `${error.traceId ?? ""}:${spans.get(toSpanKey(error.traceId, error.spanId))?.segmentId ?? ""}:${error.fingerprint}`,
      );

      return [
        ...batch.spans.flatMap((span) =>
          span.events
            .filter(
              (event) =>
                event.name === "exception" &&
                !raised.has(
                  `${span.traceId}:${span.spanId}:${event.attributes[ATTR_EXCEPTION_TYPE] ?? "Error"}`,
                ),
            )
            .map(() => `exception on span ${span.spanId} has no error`),
        ),
        ...batch.spans
          .filter((span) => span.events.filter((event) => event.name === "exception").length > 1)
          .map((span) => `span ${span.spanId} raised more than one exception`),
        ...Object.entries(copies)
          .filter(([, count]) => count > 1)
          .map(([key]) => `error ${key} repeats within one segment`),
      ];
    },
  },
  {
    rule: "R5",
    check: (batch, spans) =>
      batch.errors
        .filter((error) => error.traceId && error.spanId)
        .flatMap((error) => {
          const span = spans.get(toSpanKey(error.traceId, error.spanId));

          if (!span) {
            return [`error ${error.id} points to a missing span`];
          }

          const raisedHere = span.events.some(
            (event) =>
              event.name === "exception" &&
              event.attributes[OPENPERF_ATTR.errorId] === error.attributes[OPENPERF_ATTR.errorId],
          );

          return sift([
            isOutside(error.timestamp, span) && `error ${error.id} happens outside its span`,
            raisedHere &&
              span.status !== "error" &&
              `error ${error.id} was raised on a span that did not fail`,
          ]);
        }),
  },
  {
    rule: "R6",
    check: (batch, spans) =>
      [...batch.errors, ...batch.logs].flatMap((item) => {
        const span = spans.get(toSpanKey(item.traceId, item.spanId));
        const differs =
          span &&
          (item.environment !== span.environment ||
            item.serviceName !== span.serviceName ||
            item.resourceAttributes[ATTR_SERVICE_VERSION] !==
              span.resourceAttributes[ATTR_SERVICE_VERSION] ||
            ("userId" in item && item.userId !== undefined && item.userId !== span.userId));

        return differs ? [`${item.id} disagrees with span ${span.spanId}`] : [];
      }),
  },
  {
    rule: "R7",
    check: (batch, spans) =>
      batch.logs
        .filter((log) => log.traceId && log.spanId)
        .flatMap((log) => {
          const span = spans.get(toSpanKey(log.traceId, log.spanId));

          if (!span) {
            return [`log ${log.id} points to a missing span`];
          }

          return isOutside(log.timestamp, span) ? [`log ${log.id} happens outside its span`] : [];
        }),
  },
  {
    rule: "R11",
    check: (batch) => [
      ...batch.spans
        .filter((span) => !TRACE_ID.test(span.traceId) || !SPAN_ID.test(span.spanId))
        .map((span) => `span ${span.spanId} has a malformed id`),
      ...[...batch.errors, ...batch.logs]
        .filter((row) => !isValid(row.id) || decodeTime(row.id) !== Date.parse(row.timestamp))
        .map((row) => `${row.id} is not a ULID of its own time`),
    ],
  },
];

export const listTelemetryViolations = (batch: NormalizedBatch) => {
  const spans = mapify(batch.spans, (span) => toSpanKey(span.traceId, span.spanId));

  return rules.flatMap(({ check, rule }) =>
    check(batch, spans).map((message) => ({ rule, message })),
  );
};
