import { useLingui } from "@lingui/react/macro";
import { Metric } from "@openperf/deft";
import { type ReactNode, useState } from "react";

import type { PerformanceMetric } from "@/libs/api";
import type { PeriodLabels } from "@/libs/time-window";

import { MetricCards, MetricChart, PreviousPeriodLegend } from "../../components";

interface DetailMetricsItem {
  key: string;
  metric: PerformanceMetric | undefined;
  panel?: ReactNode;
  title: string;
}

interface DetailMetricsProps {
  items: DetailMetricsItem[];
  labels: PeriodLabels;
}

export const DetailMetrics = ({ items, labels }: DetailMetricsProps) => {
  const { t } = useLingui();
  const [open, setOpen] = useState<null | string>(null);

  return (
    <Metric.Root onValueChange={(value: string) => setOpen(value)} value={open}>
      <MetricCards
        items={items}
        onTabClick={(key) => {
          if (key === open) {
            setOpen(null);
          }
        }}
        tabsLabel={t`Key metrics`}
      />
      {items.map((item) => (
        <Metric.Panel key={item.key} value={item.key}>
          {item.panel ?? (
            <Metric.Card
              actions={<PreviousPeriodLegend labels={labels} metric={item.metric} />}
              aria-label={item.title}
              label={item.title}
              size="lg"
            >
              {item.metric && (
                <MetricChart labels={labels} metric={item.metric} title={item.title} />
              )}
            </Metric.Card>
          )}
        </Metric.Panel>
      ))}
    </Metric.Root>
  );
};
