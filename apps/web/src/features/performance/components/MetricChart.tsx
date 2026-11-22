import { useLingui } from "@lingui/react/macro";
import { Chart, chartSwatchClassNames } from "@openperf/deft";

import type { PerformanceMetric } from "@/libs/api";
import type { PeriodLabels } from "@/libs/time-window";
import { useDateTimeOptions } from "@/providers/preferences-provider";

import { healthTones } from "../constants";
import { formatAxisTime, formatMetricText } from "../libs";
import { TimeChart } from "./TimeChart";

const CHART_HEIGHT = 140;

interface MetricChartProps {
  labels: PeriodLabels;
  metric: PerformanceMetric;
  title: string;
  yDomain?: [number, number];
  yTicks?: number[];
}

export const MetricChart = ({ labels, metric, title, yDomain, yTicks }: MetricChartProps) => {
  const { i18n } = useLingui();
  const dateTime = useDateTimeOptions();
  const tone = healthTones[metric.health ?? "normal"];
  const data = metric.buckets.map((bucket) => ({
    time: Date.parse(bucket.timestamp),
    value: bucket.value,
    previous: bucket.previous,
  }));
  const spanMs = (data.at(-1)?.time ?? 0) - (data[0]?.time ?? 0);
  const comparing = metric.buckets.some((bucket) => bucket.previous !== null);

  return (
    <TimeChart
      aria-label={title}
      className="mt-5"
      data={data}
      fill={true}
      formatTick={(value) => formatAxisTime({ ...dateTime, locale: i18n.locale, spanMs, value })}
      formatValue={(value) => formatMetricText({ i18n, unit: metric.unit, value })}
      height={CHART_HEIGHT}
      keys={["value", "previous"]}
      series={[
        {
          key: "value",
          label: i18n._(labels.current),
          className: chartSwatchClassNames[tone.chart],
        },
        ...(comparing
          ? [
              {
                key: "previous",
                label: i18n._(labels.previous),
                className: chartSwatchClassNames.previous,
              },
            ]
          : []),
      ]}
      yDomain={yDomain}
      yTicks={yTicks}
    >
      <Chart.Area dataKey="value" tone={tone.chart} />
      {comparing && <Chart.Line dataKey="previous" tone="previous" />}
      <Chart.Line dataKey="value" tone={tone.chart} />
    </TimeChart>
  );
};
