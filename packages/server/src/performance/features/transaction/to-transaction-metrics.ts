import { readCount, readIsoTime, type Row } from "../../../platform/clickhouse";
import { healthRules, type MetricPeriod, toMetric, toPerMinuteSeries } from "../../libs/metric";
import { toDurationStats } from "./to-duration-stats";
import type { TransactionDetail } from "./transaction-detail-schema";

interface ToTransactionMetricsParams {
  bucketSeconds: number;
  current: TransactionPeriod;
  previous: TransactionPeriod;
}

interface TransactionPeriod {
  from: string;
  seriesRows: readonly Row[];
  summaryRow: Row | undefined;
  to: string;
  windowMinutes: number;
}

export const toTransactionMetrics = ({
  bucketSeconds,
  current,
  previous,
}: ToTransactionMetricsParams): TransactionDetail["metrics"] => {
  const toPeriods = (
    period: TransactionPeriod,
  ): Record<keyof TransactionDetail["metrics"], MetricPeriod> => {
    const stats = toDurationStats(period.summaryRow, period.windowMinutes);
    const series = period.seriesRows.map((row) => ({
      timestamp: readIsoTime(row.timestamp),
      total: readCount(row.total),
      failures: readCount(row.failures),
      p95: Number(row.p95 ?? 0),
    }));

    return {
      throughput: {
        value: stats.count > 0 ? stats.perMinute : null,
        series: toPerMinuteSeries({
          bucketSeconds,
          buckets: series,
          from: period.from,
          to: period.to,
        }),
      },
      latency: {
        value: stats.count > 0 ? stats.p95 : null,
        series: series.map((bucket) => ({
          timestamp: bucket.timestamp,
          value: bucket.total > 0 ? bucket.p95 : null,
        })),
      },
      failures: {
        value: stats.count > 0 ? stats.failureRate : null,
        series: series.map((bucket) => ({
          timestamp: bucket.timestamp,
          value: bucket.total > 0 ? bucket.failures / bucket.total : null,
        })),
      },
    };
  };
  const [now, before] = [toPeriods(current), toPeriods(previous)];

  return {
    throughput: toMetric({
      unit: "rate",
      rule: healthRules.throughput,
      current: now.throughput,
      previous: before.throughput,
    }),
    latency: toMetric({
      unit: "duration",
      rule: healthRules.latency,
      current: now.latency,
      previous: before.latency,
    }),
    failures: toMetric({
      unit: "percent",
      rule: healthRules.failureRate,
      current: now.failures,
      previous: before.failures,
    }),
  };
};
