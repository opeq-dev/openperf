import { Trans, useLingui } from "@lingui/react/macro";
import { Chart, Empty } from "@openperf/deft";

import { PAGE_CHART_HEIGHT } from "@/components/page-layout";
import type { ReleaseSeries } from "@/libs/api";
import { formatChartTime } from "@/libs/format";
import { useDateTimeOptions } from "@/providers/preferences-provider";

interface ReleaseSeriesChartProps {
  series: ReleaseSeries | undefined;
}

export const ReleaseSeriesChart = ({ series }: ReleaseSeriesChartProps) => {
  const { t, i18n } = useLingui();
  const dateTime = useDateTimeOptions();
  const formatTime = (value: number) =>
    formatChartTime({ ...dateTime, locale: i18n.locale, value });

  if (!series) {
    return <Chart.Skeleton className="mt-4" height={PAGE_CHART_HEIGHT} />;
  }

  if (series.buckets.every((bucket) => bucket.errors === 0 && bucket.failed === 0)) {
    return (
      <Empty.Root className="py-10">
        <Empty.Title>
          <Trans>No errors in this release</Trans>
        </Empty.Title>
      </Empty.Root>
    );
  }

  return (
    <Chart.Root
      aria-label={t`Errors and failed transactions over time`}
      className="mt-4"
      data={series.buckets.map((bucket) => ({
        time: Date.parse(bucket.timestamp),
        errors: bucket.errors,
        failed: bucket.failed,
      }))}
      formatTime={formatTime}
      height={PAGE_CHART_HEIGHT}
      keys={["errors", "failed"]}
      stacked={true}
    >
      <Chart.Columns
        partial={series.lastBucketPartial}
        series={[
          { className: "fill-chart-danger", key: "errors" },
          { className: "fill-chart-bar", key: "failed" },
        ]}
      />
      <Chart.Tooltip
        formatTime={formatTime}
        series={[
          { className: "bg-chart-danger", key: "errors", label: t`Errors` },
          { className: "bg-chart-bar", key: "failed", label: t`Failed transactions` },
        ]}
      />
    </Chart.Root>
  );
};
