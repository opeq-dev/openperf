import { describe, expect, it } from "vite-plus/test";

import { buildLargeTrace } from "./build-large-trace";

const buildDocuments = (spanCount: number) =>
  buildLargeTrace({ endMs: 1_800_000_000_000, runId: "run", spanCount });

const listSpans = (documents: ReturnType<typeof buildLargeTrace>) =>
  documents.flatMap((document) =>
    document.resourceSpans.flatMap((resource) =>
      resource.scopeSpans.flatMap((scope) => scope.spans),
    ),
  );

describe("buildLargeTrace", () => {
  it("should split the spans of one trace into requests of 500", () => {
    const documents = buildDocuments(1200);
    const spans = listSpans(documents);

    expect(documents.map((document) => listSpans([document]).length)).toEqual([500, 500, 200]);
    expect(new Set(spans.map((span) => span.spanId)).size).toBe(1200);
    expect(new Set(spans.map((span) => span.traceId)).size).toBe(1);
  });

  it("should hang every span but the root on an earlier span", () => {
    const spans = listSpans(buildDocuments(250));
    const positions = new Map(spans.map((span, index) => [span.spanId, index]));

    expect(spans[0]).not.toHaveProperty("parentSpanId");
    expect(
      spans
        .slice(1)
        .filter(
          (span, index) =>
            !("parentSpanId" in span) ||
            (positions.get(span.parentSpanId ?? "") ?? Number.POSITIVE_INFINITY) > index,
        ),
    ).toEqual([]);
  });
});
