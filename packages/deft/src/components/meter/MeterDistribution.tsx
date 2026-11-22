import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export interface MeterDistributionProps extends HTMLAttributes<HTMLDivElement> {
  fair: number;
  good: number;
  poor: number;
  size?: "md" | "sm";
}

export const MeterDistribution = ({
  className,
  fair,
  good,
  poor,
  size = "md",
  ...props
}: MeterDistributionProps) => (
  <div
    {...props}
    className={cn("flex w-full gap-0.5", size === "sm" ? "h-1" : "h-1.5", className)}
    data-slot="meter-distribution"
  >
    {[
      { key: "good", value: good, className: "bg-chart-bar" },
      { key: "fair", value: fair, className: "bg-chart-warning" },
      { key: "poor", value: poor, className: "bg-chart-danger" },
    ]
      .filter((part) => part.value > 0)
      .map((part) => (
        <div
          className={cn("h-full", "first:rounded-l-full", "last:rounded-r-full", part.className)}
          key={part.key}
          style={{ flexGrow: part.value }}
        />
      ))}
  </div>
);
