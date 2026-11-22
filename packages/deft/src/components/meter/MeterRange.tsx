import { scaleLog } from "d3-scale";
import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export interface MeterRangeProps extends HTMLAttributes<HTMLDivElement> {
  domain: [number, number];
  failing?: boolean;
  p50: number;
  p95: number;
  p99: number;
}

export const MeterRange = ({
  className,
  domain,
  failing = false,
  p50,
  p95,
  p99,
  ...props
}: MeterRangeProps) => {
  const scale = scaleLog().domain(domain).range([0, 100]).clamp(true);
  const x = (value: number) => Math.round(scale(value) * 100) / 100;

  return (
    <div {...props} className={cn("relative h-4 w-42 shrink-0", className)} data-slot="meter-range">
      <div className="absolute inset-x-0 top-1.75 h-0.5 rounded-full bg-chart-grid" />
      <div
        className={cn(
          "absolute top-1.25 h-1.5 rounded-sm",
          failing ? "bg-chart-danger" : "bg-chart-line-muted",
        )}
        style={{ left: `${x(p50)}%`, width: `${Math.max(x(p95) - x(p50), 1)}%` }}
      />
      <div
        className={cn(
          "absolute top-1.5 h-1 rounded-xs",
          failing ? "bg-danger-muted" : "bg-chart-bar",
        )}
        style={{ left: `${x(p95)}%`, width: `${Math.max(x(p99) - x(p95), 0.5)}%` }}
      />
      <div
        className="absolute top-0.75 h-2.5 w-0.5 -translate-x-1/2 rounded-full bg-inverse"
        style={{ left: `${x(p95)}%` }}
      />
    </div>
  );
};
