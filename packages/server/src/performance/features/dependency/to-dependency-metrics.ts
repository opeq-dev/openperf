import { healthRules, type MetricPeriod, toMetric, toPerMinuteSeries } from "../../libs/metric";
import type { DependencyMetrics } from "./dependency-metrics-schema";
import type { DependencySeries } from "./dependency-series-schema";
import type { toDependencyStats } from "./to-dependency-stats";

interface DependencyPeriod {
  from: string;
  series: DependencySeries;
  stats: ReturnType<typeof toDependencyStats>;
  to: string;
}

interface ToDependencyMetricsParams {
  current: DependencyPeriod;
  previous: DependencyPeriod;
}

const toPeriods = ({
  from,
  series,
  stats,
  to,
}: DependencyPeriod): Record<keyof DependencyMetrics, MetricPeriod> => ({
  throughput: {
    value: stats.count > 0 ? stats.perMinute : null,
    series: toPerMinuteSeries({
      bucketSeconds: series.bucketSeconds,
      buckets: series.buckets.map((bucket) => ({
        timestamp: bucket.timestamp,
        total: bucket.count,
      })),
      from,
      to,
    }),
  },
  duration: {
    value: stats.count > 0 ? stats.p95 : null,
    series: series.buckets.map((bucket) => ({ timestamp: bucket.timestamp, value: bucket.p95 })),
  },
  failures: {
    value: stats.count > 0 ? stats.failureRate : null,
    series: series.buckets.map((bucket) => ({
      timestamp: bucket.timestamp,
      value: bucket.count > 0 ? bucket.failed / bucket.count : null,
    })),
  },
});

export const toDependencyMetrics = ({
  current,
  previous,
}: ToDependencyMetricsParams): DependencyMetrics => {
  const [now, before] = [toPeriods(current), toPeriods(previous)];

  return {
    throughput: toMetric({
      unit: "rate",
      rule: healthRules.throughput,
      current: now.throughput,
      previous: before.throughput,
    }),
    duration: toMetric({
      unit: "duration",
      rule: healthRules.latency,
      current: now.duration,
      previous: before.duration,
    }),
    failures: toMetric({
      unit: "percent",
      rule: healthRules.failureRate,
      current: now.failures,
      previous: before.failures,
    }),
  };
};
