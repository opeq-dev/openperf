import { sum } from "radashi";

import { healthRules, type MetricPeriod, toMetric, toPerMinuteSeries } from "../../libs/metric";
import type { ComparedScope, ReadScope } from "../../types";
import type { BackendSummary } from "./backend-summary-schema";
import { computeApdex } from "./compute-apdex";
import { readServerSeries } from "./read-server-series";
import { readServerSummary } from "./read-server-summary";

const readPeriod = async (
  scope: ReadScope,
): Promise<Record<keyof BackendSummary, MetricPeriod>> => {
  const [summary, series] = await Promise.all([readServerSummary(scope), readServerSeries(scope)]);

  return {
    latency: {
      value: summary.count > 0 ? summary.p95 : null,
      series: series.map((bucket) => ({ timestamp: bucket.timestamp, value: bucket.p95 })),
    },
    failures: {
      value: summary.count > 0 ? summary.failureRate : null,
      series: series.map((bucket) => ({
        timestamp: bucket.timestamp,
        value: bucket.total > 0 ? bucket.failures / bucket.total : null,
      })),
    },
    apdex: {
      value: computeApdex({
        total: sum(series, (bucket) => bucket.total),
        satisfied: sum(series, (bucket) => bucket.satisfied),
        tolerating: sum(series, (bucket) => bucket.tolerating),
      }),
      series: series.map((bucket) => ({
        timestamp: bucket.timestamp,
        value: computeApdex(bucket),
      })),
    },
    throughput: {
      value: summary.count > 0 ? summary.perMinute : null,
      series: toPerMinuteSeries({
        buckets: series,
        bucketSeconds: scope.bucketSeconds,
        from: scope.from,
        to: scope.to,
      }),
    },
  };
};

export const readBackendSummary = async (scope: ComparedScope): Promise<BackendSummary> => {
  const [current, previous] = await Promise.all([readPeriod(scope), readPeriod(scope.previous)]);

  return {
    latency: toMetric({
      unit: "duration",
      rule: healthRules.latency,
      current: current.latency,
      previous: previous.latency,
    }),
    failures: toMetric({
      unit: "percent",
      rule: healthRules.failureRate,
      current: current.failures,
      previous: previous.failures,
    }),
    apdex: toMetric({
      unit: "apdex",
      rule: healthRules.apdex,
      current: current.apdex,
      previous: previous.apdex,
    }),
    throughput: toMetric({
      unit: "rate",
      rule: healthRules.throughput,
      current: current.throughput,
      previous: previous.throughput,
    }),
  };
};
