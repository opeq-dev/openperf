import { Tabs } from "../tabs";
import { MetricCard } from "./MetricCard";
import { MetricList } from "./MetricList";
import { MetricTab } from "./MetricTab";

export const Metric = {
  Card: MetricCard,
  List: MetricList,
  Panel: Tabs.Panel,
  Root: Tabs.Root,
  Tab: MetricTab,
} as const;
