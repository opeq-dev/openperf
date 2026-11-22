import { describe, expect, it } from "vite-plus/test";

import { assignSegmentIds } from "./assign-segment-ids";

interface SpanParams {
  isTransaction?: boolean;
  parentSpanId: null | string;
  spanId: string;
  traceId?: string;
}

const span = ({ spanId, parentSpanId, isTransaction = false, traceId = "t1" }: SpanParams) => ({
  traceId,
  spanId,
  parentSpanId,
  isTransaction,
  transaction: isTransaction ? `GET /${spanId}` : "",
  op: isTransaction ? "http.server" : "db",
  segmentId: "",
  segmentTransaction: "",
  segmentOp: "",
});

const segmentsOf = (spans: ReturnType<typeof span>[]) => {
  assignSegmentIds(spans);

  return Object.fromEntries(
    spans.map((item) => [`${item.traceId}:${item.spanId}`, item.segmentId]),
  );
};

describe("assignSegmentIds", () => {
  it("should attach nested spans to their nearest transaction ancestor", () => {
    expect(
      segmentsOf([
        span({ spanId: "root", parentSpanId: null, isTransaction: true }),
        span({ spanId: "mw", parentSpanId: "root" }),
        span({ spanId: "db", parentSpanId: "mw" }),
      ]),
    ).toEqual({ "t1:root": "root", "t1:mw": "root", "t1:db": "root" });
  });

  it("should start a new segment at a transaction nested inside another", () => {
    expect(
      segmentsOf([
        span({ spanId: "page", parentSpanId: null, isTransaction: true }),
        span({ spanId: "fetch", parentSpanId: "page" }),
        span({ spanId: "api", parentSpanId: "fetch", isTransaction: true }),
        span({ spanId: "db", parentSpanId: "api" }),
      ]),
    ).toEqual({ "t1:page": "page", "t1:fetch": "page", "t1:api": "api", "t1:db": "api" });
  });

  it("should copy the transaction and op of the segment root onto its spans", () => {
    const spans = [
      span({ spanId: "api", parentSpanId: null, isTransaction: true }),
      span({ spanId: "db", parentSpanId: "api" }),
      span({ spanId: "lost", parentSpanId: "missing" }),
    ];
    assignSegmentIds(spans);
    expect(spans.map((item) => [item.segmentTransaction, item.segmentOp])).toEqual([
      ["GET /api", "http.server"],
      ["GET /api", "http.server"],
      ["", ""],
    ]);
  });

  it("should leave the segment empty when an ancestor is missing from the batch", () => {
    expect(segmentsOf([span({ spanId: "db", parentSpanId: "lost" })])).toEqual({ "t1:db": "" });
  });

  it("should not link spans across traces that reuse a span id", () => {
    expect(
      segmentsOf([
        span({ spanId: "root", parentSpanId: null, isTransaction: true }),
        span({ spanId: "db", parentSpanId: "root", traceId: "t2" }),
      ]),
    ).toEqual({ "t1:root": "root", "t2:db": "" });
  });

  it("should stop at a parent cycle when no transaction is on it", () => {
    expect(
      segmentsOf([
        span({ spanId: "a", parentSpanId: "b" }),
        span({ spanId: "b", parentSpanId: "a" }),
      ]),
    ).toEqual({ "t1:a": "", "t1:b": "" });
  });
});
