import { describe, expect, it } from "bun:test";

import type { NormalizedBatch } from "./ingest";
import { listTelemetryViolations } from "./list-telemetry-violations";
import { normalizeSeedFixture } from "./testing";

const MISSING_SPAN_ID = "ffffffffffffffff";

const batch = normalizeSeedFixture({ seed: 1, days: 1, platform: "server", volume: 0.5 });

const findOrThrow = <Item>(items: Item[], predicate: (item: Item) => boolean) => {
  const found = items.find((item) => predicate(item));

  if (found === undefined) {
    throw new Error("Expected the seed fixture to have a matching record");
  }

  return found;
};

const raisingSpan = findOrThrow(batch.spans, (span) => {
  return span.events.some((event) => event.name === "exception");
});
const raisedError = findOrThrow(batch.errors, (error) => error.spanId === raisingSpan.spanId);
const childSpan = findOrThrow(batch.spans, (span) => {
  return span.parentSpanId !== null && span.kind !== "consumer";
});
const leafSpan = findOrThrow(batch.spans, (span) => {
  return (
    span.parentSpanId !== null &&
    [...batch.spans.map((item) => item.parentSpanId), ...batch.errors.map((item) => item.spanId)]
      .concat(batch.logs.map((item) => item.spanId))
      .every((spanId) => spanId !== span.spanId)
  );
});
const linkedLog = findOrThrow(batch.logs, (log) => log.spanId !== null);

const replaceSpan = (
  spanId: string,
  change: (span: NormalizedBatch["spans"][number]) => NormalizedBatch["spans"][number],
): NormalizedBatch => {
  return {
    ...batch,
    spans: batch.spans.map((span) => (span.spanId === spanId ? change(span) : span)),
  };
};

const replaceError = (
  change: (error: NormalizedBatch["errors"][number]) => NormalizedBatch["errors"][number],
): NormalizedBatch => {
  return {
    ...batch,
    errors: batch.errors.map((error) => (error.id === raisedError.id ? change(error) : error)),
  };
};

const replaceLog = (
  change: (log: NormalizedBatch["logs"][number]) => NormalizedBatch["logs"][number],
): NormalizedBatch => {
  return {
    ...batch,
    logs: batch.logs.map((log) => (log.id === linkedLog.id ? change(log) : log)),
  };
};

describe("listTelemetryViolations", () => {
  it.each([
    {
      broken: "a span points to a missing parent",
      rule: "R1",
      message: `span ${childSpan.spanId} points to a missing parent ${MISSING_SPAN_ID}`,
      build: () =>
        replaceSpan(childSpan.spanId, (span) => ({ ...span, parentSpanId: MISSING_SPAN_ID })),
    },
    {
      broken: "a trace has a second root",
      rule: "R1",
      message: `trace ${childSpan.traceId} has no single root`,
      build: () => replaceSpan(childSpan.spanId, (span) => ({ ...span, parentSpanId: null })),
    },
    {
      broken: "a span ends after its parent",
      rule: "R2",
      message: `span ${childSpan.spanId} leaves its parent ${childSpan.parentSpanId ?? ""}`,
      build: () => {
        return replaceSpan(childSpan.spanId, (span) => ({
          ...span,
          endTime: "9999-12-31T00:00:00.000000Z",
        }));
      },
    },
    {
      broken: "an exception on a span has no error",
      rule: "R4",
      message: `exception on span ${raisingSpan.spanId} has no error`,
      build: () => ({
        ...batch,
        errors: batch.errors.filter((error) => error.id !== raisedError.id),
      }),
    },
    {
      broken: "a span raises two exceptions",
      rule: "R4",
      message: `span ${raisingSpan.spanId} raised more than one exception`,
      build: () => {
        return replaceSpan(raisingSpan.spanId, (span) => ({
          ...span,
          events: [...span.events, ...span.events],
        }));
      },
    },
    {
      broken: "an error repeats within a segment",
      rule: "R4",
      message: `error ${raisedError.traceId ?? ""}:${raisingSpan.segmentId}:${raisedError.fingerprint} repeats within one segment`,
      build: () => ({ ...batch, errors: [...batch.errors, raisedError] }),
    },
    {
      broken: "an error points to a missing span",
      rule: "R5",
      message: `error ${raisedError.id} points to a missing span`,
      build: () => replaceError((error) => ({ ...error, spanId: MISSING_SPAN_ID })),
    },
    {
      broken: "an error happens before its span",
      rule: "R5",
      message: `error ${raisedError.id} happens outside its span`,
      build: () => replaceError((error) => ({ ...error, timestamp: "1970-01-01T00:00:00.000Z" })),
    },
    {
      broken: "an error is raised on a span that did not fail",
      rule: "R5",
      message: `error ${raisedError.id} was raised on a span that did not fail`,
      build: () => replaceSpan(raisingSpan.spanId, (span) => ({ ...span, status: "ok" })),
    },
    {
      broken: "an error has another environment than its span",
      rule: "R6",
      message: `${raisedError.id} disagrees with span ${raisingSpan.spanId}`,
      build: () => replaceError((error) => ({ ...error, environment: "staging" })),
    },
    {
      broken: "a log points to a missing span",
      rule: "R7",
      message: `log ${linkedLog.id} points to a missing span`,
      build: () => replaceLog((log) => ({ ...log, spanId: MISSING_SPAN_ID })),
    },
    {
      broken: "a log happens after its span",
      rule: "R7",
      message: `log ${linkedLog.id} happens outside its span`,
      build: () => replaceLog((log) => ({ ...log, timestamp: "9999-12-31T00:00:00.000Z" })),
    },
    {
      broken: "a span has a malformed id",
      rule: "R11",
      message: "span LEAF has a malformed id",
      build: () => replaceSpan(leafSpan.spanId, (span) => ({ ...span, spanId: "LEAF" })),
    },
    {
      broken: "an error id is not a ULID",
      rule: "R11",
      message: "error-1 is not a ULID of its own time",
      build: () => replaceError((error) => ({ ...error, id: "error-1" })),
    },
  ])("should report $rule when $broken", ({ build, message, rule }) => {
    expect(listTelemetryViolations(build())).toContainEqual({ rule, message });
  });
});
