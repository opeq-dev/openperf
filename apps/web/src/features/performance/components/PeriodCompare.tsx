import { useLingui } from "@lingui/react/macro";
import { Meter } from "@openperf/deft";

import type { PerformanceMetric } from "@/libs/api";
import type { PeriodLabels } from "@/libs/time-window";

import { healthTones } from "../constants";
import { formatMetricText } from "../libs";

interface PeriodCompareProps {
  labels: PeriodLabels;
  metric: PerformanceMetric | undefined;
}

export const PeriodCompare = ({ labels, metric }: PeriodCompareProps) => {
  const { i18n } = useLingui();

  if (!metric || metric.value === null || metric.previous === null) {
    return null;
  }

  return (
    <Meter.Compare
      current={{
        label: i18n._(labels.current),
        text: formatMetricText({ i18n, unit: metric.unit, value: metric.value }),
        value: metric.value,
      }}
      previous={{
        label: i18n._(labels.previous),
        text: formatMetricText({ i18n, unit: metric.unit, value: metric.previous }),
        value: metric.previous,
      }}
      tone={healthTones[metric.health ?? "normal"].chart}
    />
  );
};
