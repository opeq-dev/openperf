import type { ReactNode } from "react";

import type { PerformanceMetric } from "@/libs/api";
import type { PeriodLabels } from "@/libs/time-window";

import { MetricCard, MetricChart, PeriodCompare, PreviousPeriodLegend } from "../../components";

interface MetricHeroProps {
  aside?: ReactNode;
  labels: PeriodLabels;
  metric: PerformanceMetric | undefined;
  title: string;
  yDomain?: [number, number];
  yTicks?: number[];
}

export const MetricHero = ({ aside, labels, metric, title, yDomain, yTicks }: MetricHeroProps) => (
  <MetricCard
    actions={<PreviousPeriodLegend labels={labels} metric={metric} />}
    aside={aside ?? <PeriodCompare labels={labels} metric={metric} />}
    metric={metric}
    size="lg"
    title={title}
  >
    {metric && (
      <MetricChart
        labels={labels}
        metric={metric}
        title={title}
        yDomain={yDomain}
        yTicks={yTicks}
      />
    )}
  </MetricCard>
);
