import { Metric, Sparkline } from "@openperf/deft";

import type { PerformanceMetric } from "@/libs/api";
import { cn } from "@/libs/tailwind";

import { healthTones } from "../constants";
import { MetricCard } from "./MetricCard";

const COLUMNS: Record<number, string> = {
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
  5: "md:grid-cols-5",
};

interface MetricCardsItem {
  key: string;
  metric: PerformanceMetric | undefined;
  partial?: boolean;
  title: string;
}

interface MetricCardsProps {
  items: MetricCardsItem[];
  onTabClick?: (key: string) => void;
  tabsLabel?: string;
}

export const MetricCards = ({ items, onTabClick, tabsLabel }: MetricCardsProps) => {
  const cards = items.map((item) => (
    <MetricCard
      backdrop={
        item.metric && (
          <Sparkline.Root
            area={true}
            partial={item.partial}
            size="cover"
            tone={healthTones[item.metric.health ?? "normal"].chart}
            values={item.metric.buckets.map((bucket) => bucket.value)}
          />
        )
      }
      key={item.key}
      metric={item.metric}
      name={tabsLabel === undefined ? undefined : item.key}
      onClick={onTabClick && (() => onTabClick(item.key))}
      title={item.title}
    />
  ));
  const className = cn("grid gap-3", COLUMNS[items.length]);

  return tabsLabel === undefined ? (
    <section className={className}>{cards}</section>
  ) : (
    <Metric.List aria-label={tabsLabel} className={className}>
      {cards}
    </Metric.List>
  );
};
