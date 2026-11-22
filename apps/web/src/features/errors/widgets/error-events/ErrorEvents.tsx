import { useLingui } from "@lingui/react/macro";
import { sum } from "radashi";

import { MetricCards } from "@/features/performance/components";
import { toSeriesMetric } from "@/features/performance/libs";
import type { ErrorEventSeries } from "@/libs/api";

interface ErrorEventsProps {
  series: ErrorEventSeries | undefined;
}

export const ErrorEvents = ({ series }: ErrorEventsProps) => {
  const { t } = useLingui();
  const counts = [
    { key: "regressed", title: t`Regressed` },
    { key: "unhandled", title: t`Unhandled` },
  ] as const;

  return (
    <MetricCards
      items={[
        {
          key: "total",
          partial: series?.lastBucketPartial,
          title: t`Error events`,
          metric:
            series &&
            toSeriesMetric({
              unit: "count",
              value: series.total,
              points: series.buckets.map((bucket) => ({
                timestamp: bucket.timestamp,
                value: bucket.count,
              })),
            }),
        },
        ...counts.map((count) => ({
          key: count.key,
          partial: series?.lastBucketPartial,
          title: count.title,
          metric:
            series &&
            toSeriesMetric({
              unit: "count",
              value: sum(series.buckets, (bucket) => bucket[count.key]),
              points: series.buckets.map((bucket) => ({
                timestamp: bucket.timestamp,
                value: bucket[count.key],
              })),
            }),
        })),
      ]}
    />
  );
};
