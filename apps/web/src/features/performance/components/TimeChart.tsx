import { useLingui } from "@lingui/react/macro";
import { Chart, type ChartRootProps, type ChartTooltipSeries } from "@openperf/deft";
import type { ReactNode } from "react";

import { formatChartTime } from "@/libs/format";
import { useDateTimeOptions } from "@/providers/preferences-provider";

interface TimeChartProps extends Omit<ChartRootProps, "formatTime"> {
  formatTick?: (time: number) => ReactNode;
  series: ChartTooltipSeries[];
}

export const TimeChart = ({
  children,
  formatTick,
  formatValue,
  series,
  ...props
}: TimeChartProps) => {
  const { i18n } = useLingui();
  const dateTime = useDateTimeOptions();
  const formatTime = (value: number) =>
    formatChartTime({ ...dateTime, locale: i18n.locale, value });

  return (
    <Chart.Root {...props} formatTime={formatTick ?? formatTime} formatValue={formatValue}>
      {children}
      <Chart.Tooltip formatTime={formatTime} formatValue={formatValue} series={series} />
    </Chart.Root>
  );
};
