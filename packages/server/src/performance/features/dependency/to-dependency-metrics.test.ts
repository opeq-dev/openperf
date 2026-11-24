import { describe, expect, it } from "bun:test";

import type { DependencySeries } from "./dependency-series-schema";
import { toDependencyMetrics } from "./to-dependency-metrics";
import { toDependencyStats } from "./to-dependency-stats";

const bucket = (timestamp: string, calls: { count: number; failed: number }) => ({
  timestamp,
  ...calls,
  avg: null,
  p95: null,
  status2xx: 0,
  status3xx: 0,
  status4xx: 0,
  status5xx: 0,
});

const period = (window: { from: string; to: string }, buckets: DependencySeries["buckets"]) => ({
  ...window,
  series: { bucketSeconds: 60, buckets },
  stats: toDependencyStats(
    { total: String(buckets.reduce((sum, item) => sum + item.count, 0)) },
    2,
  ),
});

describe("toDependencyMetrics", () => {
  it("should turn each bucket into a call rate and a failure rate", () => {
    const metrics = toDependencyMetrics({
      current: period({ from: "2026-09-25T00:00:00.000Z", to: "2026-09-25T00:02:00.000Z" }, [
        bucket("2026-09-25T00:00:00.000Z", { count: 10, failed: 5 }),
        bucket("2026-09-25T00:01:00.000Z", { count: 0, failed: 0 }),
      ]),
      previous: period({ from: "2026-09-24T23:58:00.000Z", to: "2026-09-25T00:00:00.000Z" }, []),
    });

    expect(metrics.throughput.buckets.map((item) => item.value)).toEqual([10, 0]);
    expect(metrics.failures.buckets.map((item) => item.value)).toEqual([0.5, null]);
  });
});
