import type { MetricPeriod } from "./types";

interface ToPerMinuteSeriesParams {
  buckets: readonly { timestamp: string; total: number }[];
  bucketSeconds: number;
  from: string;
  to: string;
}

export const toPerMinuteSeries = ({
  bucketSeconds,
  buckets,
  from,
  to,
}: ToPerMinuteSeriesParams): MetricPeriod["series"] =>
  buckets.map((bucket) => {
    const start = Date.parse(bucket.timestamp);
    const covered =
      Math.min(start + bucketSeconds * 1000, Date.parse(to)) - Math.max(start, Date.parse(from));

    return {
      timestamp: bucket.timestamp,
      value: covered > 0 ? bucket.total / (covered / 60_000) : null,
    };
  });
