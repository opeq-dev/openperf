import { useLingui } from "@lingui/react/macro";
import { Chart, chartSwatchClassNames } from "@openperf/deft";

import type { PerformanceMetric } from "@/libs/api";
import type { PeriodLabels } from "@/libs/time-window";

interface PreviousPeriodLegendProps {
  labels: PeriodLabels;
  metric: PerformanceMetric | undefined;
}

export const PreviousPeriodLegend = ({ labels, metric }: PreviousPeriodLegendProps) => {
  const { i18n } = useLingui();

  return metric?.buckets.some((bucket) => bucket.previous !== null) ? (
    <Chart.Legend
      items={[
        {
          key: "previous",
          label: i18n._(labels.compare),
          className: chartSwatchClassNames.previous,
        },
      ]}
    />
  ) : null;
};
