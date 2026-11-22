import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";
import { getScalePosition } from "./libs";

export interface MeterScaleProps extends HTMLAttributes<HTMLSpanElement> {
  good: number;
  poor: number;
  value?: number | undefined;
}

export const MeterScale = ({ className, good, poor, value, ...props }: MeterScaleProps) => (
  <span {...props} className={cn("relative block h-2.5 w-full", className)} data-slot="meter-scale">
    <span className="absolute inset-x-0 top-0.5 grid h-1.5 grid-cols-3 gap-0.5 overflow-hidden rounded-xs">
      <span className="bg-chart-bar" />
      <span className="bg-chart-warning" />
      <span className="bg-chart-danger" />
    </span>
    {value !== undefined && (
      <span
        className="absolute top-0 h-2.5 w-0.5 -translate-x-1/2 rounded-xs bg-inverse ring-2 ring-ground"
        style={{ left: `${Math.round(getScalePosition({ good, poor, value }) * 10_000) / 100}%` }}
      />
    )}
  </span>
);
