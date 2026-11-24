import { describe, expect, it } from "bun:test";

import { toTransactionMetrics } from "./to-transaction-metrics";

const previous = {
  from: "2026-09-24T23:58:00.000Z",
  to: "2026-09-25T00:00:00.000Z",
  seriesRows: [],
  summaryRow: undefined,
  windowMinutes: 2,
};

describe("toTransactionMetrics", () => {
  it("should turn each bucket into a call rate, a latency and a failure rate", () => {
    const metrics = toTransactionMetrics({
      bucketSeconds: 60,
      current: {
        from: "2026-09-25T00:00:00.000Z",
        to: "2026-09-25T00:02:00.000Z",
        seriesRows: [
          { timestamp: "2026-09-25T00:00:00.000Z", total: "10", failures: "2", p95: 300 },
          { timestamp: "2026-09-25T00:01:00.000Z", total: "0", failures: "0", p95: null },
        ],
        summaryRow: { total: "10" },
        windowMinutes: 2,
      },
      previous,
    });

    expect(metrics.throughput.buckets.map((bucket) => bucket.value)).toEqual([10, 0]);
    expect(metrics.latency.buckets.map((bucket) => bucket.value)).toEqual([300, null]);
    expect(metrics.failures.buckets.map((bucket) => bucket.value)).toEqual([0.2, null]);
  });
});
