import { getHealth } from "./get-health";
import type { PerformanceMetric, PerformanceUnit } from "./performance-metric-schema";
import type { HealthRule, MetricPeriod } from "./types";

interface ToMetricParams {
  current: MetricPeriod;
  previous: MetricPeriod;
  rule: HealthRule;
  unit: PerformanceUnit;
}

export const toMetric = ({ current, previous, rule, unit }: ToMetricParams): PerformanceMetric => {
  const rate = (value: null | number, before: null | number) =>
    value === null ? null : getHealth({ rule, value, previous: before });

  return {
    unit,
    value: current.value,
    previous: previous.value,
    health: rate(current.value, previous.value),
    buckets: current.series.map((point, index) => {
      const before = previous.series[index]?.value ?? null;

      return {
        timestamp: point.timestamp,
        value: point.value,
        previous: before,
        health: rate(point.value, before),
      };
    }),
  };
};
