import { useLingui } from "@lingui/react/macro";
import { Chart } from "@openperf/deft";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { PAGE_CHART_HEIGHT } from "@/components/page-layout";
import {
  type ErrorGroupDetail,
  type ErrorOccurrenceNavigation,
  errorSeriesOptions,
  releaseFindAllOptions,
} from "@/libs/api";
import { formatChartTime } from "@/libs/format";
import type { PageQueryBuilder } from "@/libs/page-query";
import { useDateTimeOptions } from "@/providers/preferences-provider";

import { ReleaseRanges } from "../../components";
import { OCCURRENCE_SERIES_BUCKETS } from "../../constants";
import { toReleaseMarkers, toReleasesQuery } from "../../libs";

interface GetColumnClassNameParams {
  bucketMs: number;
  data: readonly { time: number }[];
  index: number;
  latestReleaseAt: number;
  selectedAt: number;
}

const getColumnClassName = ({
  bucketMs,
  data,
  index,
  latestReleaseAt,
  selectedAt,
}: GetColumnClassNameParams) => {
  const time = data[index]?.time ?? 0;

  if (selectedAt >= time && selectedAt < time + bucketMs) {
    return "fill-chart-line";
  }

  return time + bucketMs > latestReleaseAt ? "fill-chart-line-muted" : "fill-chart-bar";
};

const getCountTicks = (maxCount: number) => {
  const half = Math.max(maxCount / 2, 1);
  const magnitude = 10 ** Math.floor(Math.log10(half));
  const step =
    [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]
      .map((factor) => factor * magnitude)
      .find((value) => value >= half && Number.isInteger(value)) ?? 10 * magnitude;

  return [0, step, step * 2];
};

export interface OccurrenceChartProps {
  error: Pick<ErrorGroupDetail, "id" | "projectId">;
  navigation: ErrorOccurrenceNavigation | undefined;
  onSelectBucket: (bucket: { from: string; to: string }) => void;
  pendingAt: string | undefined;
  time: PageQueryBuilder["time"];
}

export const OccurrenceChart = ({
  error,
  navigation,
  onSelectBucket,
  pendingAt,
  time,
}: OccurrenceChartProps) => {
  const { t, i18n } = useLingui();
  const dateTime = useDateTimeOptions();

  const { data: series } = useQuery({
    ...errorSeriesOptions({
      path: { id: error.id },
      query: { from: time.from, to: time.to, buckets: OCCURRENCE_SERIES_BUCKETS },
    }),
    placeholderData: keepPreviousData,
  });

  const { data: releases } = useQuery({
    ...releaseFindAllOptions({
      query: toReleasesQuery({ from: time.from, to: time.to, projectIds: [error.projectId] }),
    }),
    placeholderData: keepPreviousData,
  });

  const markers = toReleaseMarkers(releases?.data ?? []);
  const latestReleaseAt = markers.at(-1)?.time ?? Number.POSITIVE_INFINITY;
  const bucketMs = (series?.bucketSeconds ?? 0) * 1000;
  const data = (series?.buckets ?? []).map((bucket) => ({
    time: Date.parse(bucket.timestamp),
    count: bucket.count,
  }));
  const selectedAt = Date.parse(pendingAt ?? navigation?.occurrence?.timestamp ?? "");
  const ticks = getCountTicks(Math.max(...data.map((datum) => datum.count), 1));
  const formatTime = (value: number) =>
    formatChartTime({ ...dateTime, locale: i18n.locale, value });

  if (!series) {
    return <Chart.Skeleton className="mt-4 gap-3" height={PAGE_CHART_HEIGHT} />;
  }

  return (
    <Chart.Root
      aria-label={t`Occurrences over time`}
      className="mt-4 gap-3"
      data={data}
      formatTime={formatTime}
      height={PAGE_CHART_HEIGHT}
      keys={["count"]}
      yDomain={[0, ticks.at(-1) ?? 1]}
      yTicks={ticks}
    >
      <ReleaseRanges
        formatTime={formatTime}
        markers={markers}
        times={data.map((datum) => datum.time)}
      />
      <Chart.Columns
        getClassName={(index) =>
          getColumnClassName({ bucketMs, data, index, latestReleaseAt, selectedAt })
        }
        partial={series.lastBucketPartial}
        series={[{ className: "fill-chart-bar", key: "count" }]}
      />
      <Chart.Tooltip
        formatTime={formatTime}
        onSelect={(index) => {
          const bucketAt = data[index]?.time;

          if (bucketAt !== undefined) {
            onSelectBucket({
              from: new Date(bucketAt).toISOString(),
              to: new Date(bucketAt + bucketMs).toISOString(),
            });
          }
        }}
        series={[{ className: "bg-chart-bar", key: "count", label: t`Occurrences` }]}
      />
    </Chart.Root>
  );
};
