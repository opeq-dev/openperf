import { useLingui } from "@lingui/react/macro";

import type { DependencyMetrics } from "@/libs/api";
import type { PeriodLabels } from "@/libs/time-window";

import { DetailMetrics } from "../detail";

interface DependencySummaryProps {
  labels: PeriodLabels;
  metrics: DependencyMetrics;
}

export const DependencySummary = ({ labels, metrics }: DependencySummaryProps) => {
  const { t } = useLingui();

  return (
    <DetailMetrics
      items={[
        { key: "duration", title: t`Duration p95`, metric: metrics.duration },
        { key: "throughput", title: t`Throughput`, metric: metrics.throughput },
        { key: "failures", title: t`Failure rate`, metric: metrics.failures },
      ]}
      labels={labels}
    />
  );
};
