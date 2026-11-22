import { describe, expect, it } from "vite-plus/test";

import { healthRules } from "./constants";
import { toMetric } from "./to-metric";

const point = (hour: number, value: null | number) => ({
  timestamp: `2026-11-09T0${hour}:00:00.000Z`,
  value,
});

describe("toMetric", () => {
  it("should rate the range and each bucket against the same bucket of the previous range", () => {
    const metric = toMetric({
      unit: "duration",
      rule: healthRules.latency,
      current: { value: 412, series: [point(0, 300), point(1, 900)] },
      previous: { value: 349, series: [point(0, 349), point(1, 349)] },
    });

    expect(metric).toMatchObject({ value: 412, previous: 349, health: "degraded" });
    expect(metric.buckets.map((bucket) => [bucket.previous, bucket.health])).toEqual([
      [349, "improved"],
      [349, "critical"],
    ]);
  });

  it("should report no health without a value", () => {
    const metric = toMetric({
      unit: "duration",
      rule: healthRules.latency,
      current: { value: null, series: [point(0, null)] },
      previous: { value: 10, series: [point(0, 10)] },
    });

    expect([metric.health, metric.buckets[0]?.health]).toEqual([null, null]);
  });

  it("should compare a bucket with nothing when the previous range is shorter", () => {
    const metric = toMetric({
      unit: "duration",
      rule: healthRules.latency,
      current: { value: 100, series: [point(0, 100)] },
      previous: { value: null, series: [] },
    });

    expect(metric.buckets[0]).toMatchObject({ previous: null, health: "normal" });
  });
});
