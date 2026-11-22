import { useLingui } from "@lingui/react/macro";
import { sum } from "radashi";

import { MetricCards } from "@/features/performance/components";
import { toSeriesMetric } from "@/features/performance/libs";
import type { TraceSeries } from "@/libs/api";

interface TraceVolumeProps {
  series: TraceSeries | undefined;
}

export const TraceVolume = ({ series }: TraceVolumeProps) => {
  const { t } = useLingui();
  const total = sum(series?.buckets ?? [], (bucket) => bucket.ok + bucket.failed);
  const failed = sum(series?.buckets ?? [], (bucket) => bucket.failed);

  return (
    <MetricCards
      items={[
        {
          key: "total",
          partial: series?.lastBucketPartial,
          title: t`Trace volume`,
          metric:
            series &&
            toSeriesMetric({
              unit: "count",
              value: total,
              points: series.buckets.map((bucket) => ({
                timestamp: bucket.timestamp,
                value: bucket.ok + bucket.failed,
              })),
            }),
        },
        {
          key: "failed",
          partial: series?.lastBucketPartial,
          title: t`With errors`,
          metric:
            series &&
            toSeriesMetric({
              unit: "count",
              value: failed,
              points: series.buckets.map((bucket) => ({
                timestamp: bucket.timestamp,
                value: bucket.failed,
              })),
            }),
        },
        {
          key: "rate",
          title: t`Failure rate`,
          metric:
            series &&
            toSeriesMetric({
              unit: "percent",
              value: total > 0 ? failed / total : 0,
              points: series.buckets.map((bucket) => ({
                timestamp: bucket.timestamp,
                value:
                  bucket.ok + bucket.failed > 0
                    ? bucket.failed / (bucket.ok + bucket.failed)
                    : null,
              })),
            }),
        },
      ]}
    />
  );
};
