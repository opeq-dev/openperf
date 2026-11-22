import { useLingui } from "@lingui/react/macro";
import { type MetricCardProps as DeftMetricCardProps, Metric, Skeleton } from "@openperf/deft";
import type { ReactNode } from "react";

import type { PerformanceMetric } from "@/libs/api";

import { healthTones } from "../constants";
import { formatMetricChange, formatMetricValue } from "../libs";
import { HealthLabel } from "./HealthLabel";

interface MetricCardProps {
  actions?: ReactNode;
  aside?: ReactNode;
  backdrop?: ReactNode;
  children?: ReactNode;
  metric: PerformanceMetric | undefined;
  name?: string;
  onClick?: () => void;
  size?: "lg" | "md";
  title: string;
}

export const MetricCard = ({
  actions,
  aside,
  backdrop,
  children,
  metric,
  name,
  onClick,
  size = "md",
  title,
}: MetricCardProps) => {
  const { i18n } = useLingui();
  const formatted =
    metric?.value === null || metric === undefined
      ? null
      : formatMetricValue({ i18n, unit: metric.unit, value: metric.value });
  const props: DeftMetricCardProps = metric
    ? {
        actions,
        "aria-label": title,
        aside,
        backdrop,
        children,
        delta: formatMetricChange({ i18n, ...metric }),
        label: title,
        onClick,
        size,
        status: metric.health && <HealthLabel health={metric.health} />,
        tone: healthTones[metric.health ?? "normal"].status,
        unit: formatted?.caption ?? formatted?.unit,
        value: formatted?.amount ?? "—",
      }
    : {
        children: <Skeleton.Root className={size === "lg" ? "h-44" : "h-10"} />,
        label: title,
        onClick,
        size,
      };

  return name === undefined ? <Metric.Card {...props} /> : <Metric.Tab {...props} name={name} />;
};
