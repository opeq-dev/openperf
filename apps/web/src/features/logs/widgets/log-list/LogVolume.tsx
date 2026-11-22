import { useLingui } from "@lingui/react/macro";
import { sum } from "radashi";

import { severityLabels } from "@/components/severity";
import { MetricCards } from "@/features/performance/components";
import { toSeriesMetric } from "@/features/performance/libs";
import { type LogSeries, zSeverity } from "@/libs/api";

interface LogVolumeProps {
  series: LogSeries | undefined;
}

export const LogVolume = ({ series }: LogVolumeProps) => {
  const { t, i18n } = useLingui();
  const toMetric = (count: (bucket: LogSeries["buckets"][number]) => number) =>
    series &&
    toSeriesMetric({
      unit: "count",
      value: sum(series.buckets, count),
      points: series.buckets.map((bucket) => ({
        timestamp: bucket.timestamp,
        value: count(bucket),
      })),
    });

  return (
    <MetricCards
      items={[
        {
          key: "total",
          partial: series?.lastBucketPartial,
          title: t`Log volume`,
          metric: toMetric((bucket) => sum(zSeverity.options, (severity) => bucket[severity])),
        },
        {
          key: "error",
          partial: series?.lastBucketPartial,
          title: i18n._(severityLabels.error),
          metric: toMetric((bucket) => bucket.error + bucket.fatal),
        },
        {
          key: "warn",
          partial: series?.lastBucketPartial,
          title: i18n._(severityLabels.warn),
          metric: toMetric((bucket) => bucket.warn),
        },
      ]}
    />
  );
};
