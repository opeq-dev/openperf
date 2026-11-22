import { useLingui } from "@lingui/react/macro";
import { Meter, Metric } from "@openperf/deft";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { formatMetricChange } from "@/features/performance/libs";
import { errorStatsOptions } from "@/libs/api";
import { formatNumber } from "@/libs/format";
import { periodLabels } from "@/libs/time-window";

import { OccurrenceChart, type OccurrenceChartProps } from "./Chart";

export const Occurrences = (props: OccurrenceChartProps) => {
  const { t, i18n } = useLingui();
  const { data: stats } = useQuery({
    ...errorStatsOptions({
      path: { id: props.error.id },
      query: { from: props.time.from, to: props.time.to },
    }),
    placeholderData: keepPreviousData,
  });
  const labels = periodLabels[props.time.custom ? "custom" : props.time.range];
  const events = stats ? formatNumber(stats.events, i18n) : "—";

  return (
    <Metric.Card
      aria-label={t`Occurrences`}
      aside={
        stats && (
          <Meter.Compare
            current={{ label: i18n._(labels.current), text: events, value: stats.events }}
            previous={{
              label: i18n._(labels.previous),
              text: formatNumber(stats.previousEvents, i18n),
              value: stats.previousEvents,
            }}
          />
        )
      }
      delta={
        stats &&
        formatMetricChange({
          i18n,
          previous: stats.previousEvents,
          unit: "count",
          value: stats.events,
        })
      }
      label={t`Occurrences`}
      size="lg"
      value={events}
    >
      <OccurrenceChart {...props} />
    </Metric.Card>
  );
};
