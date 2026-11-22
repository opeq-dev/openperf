import { useLingui } from "@lingui/react/macro";
import { Chart, type ChartDatum } from "@openperf/deft";
import { vitalDisplayOrder } from "@openperf/shared";

import type { VitalSeries } from "@/libs/api";
import { vitalLabels } from "@/libs/vocabulary";
import { useDateTimeOptions } from "@/providers/preferences-provider";

import { TimeChart } from "../../components";
import { SCORE_TICKS, vitalChartTones } from "../../constants";
import {
  formatAxisTime,
  formatMetricText,
  formatVitalValue,
  toP75Metrics,
  toScoreParts,
} from "../../libs";

interface VitalScoreChartProps {
  series: VitalSeries;
}

export const VitalScoreChart = ({ series }: VitalScoreChartProps) => {
  const { t, i18n } = useLingui();
  const dateTime = useDateTimeOptions();
  const data = series.buckets.map((bucket) => {
    const vitals = toP75Metrics((name) => bucket[name]);

    return Object.assign(
      { time: Date.parse(bucket.timestamp) },
      toScoreParts(vitals),
      Object.fromEntries(vitalDisplayOrder.map((name) => [`${name}P75`, bucket[name]])),
    );
  });
  const spanMs = (data.at(-1)?.time ?? 0) - (data[0]?.time ?? 0);

  return (
    <TimeChart
      aria-label={t`Web vitals score over time`}
      className="mt-5"
      data={data}
      formatTick={(value) => formatAxisTime({ ...dateTime, locale: i18n.locale, spanMs, value })}
      formatValue={(value) => formatMetricText({ i18n, unit: "score", value })}
      keys={[...vitalDisplayOrder]}
      series={vitalDisplayOrder.map((name) => ({
        key: name,
        label: vitalLabels[name],
        className: vitalChartTones[name].swatch,
        formatValue: (value: number) => formatMetricText({ i18n, unit: "score", value }),
        note: (datum: ChartDatum) => {
          const p75 = datum[`${name}P75`];
          return typeof p75 === "number" ? formatVitalValue({ i18n, name, value: p75 }) : null;
        },
      }))}
      stacked={true}
      yDomain={[0, 100]}
      yTicks={SCORE_TICKS}
    >
      <Chart.StackedArea
        series={vitalDisplayOrder.map((name) => ({
          key: name,
          className: vitalChartTones[name].fill,
        }))}
      />
    </TimeChart>
  );
};
