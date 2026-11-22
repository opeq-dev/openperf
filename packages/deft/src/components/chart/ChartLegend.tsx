import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../../libs/tailwind";
import type { ChartSeries } from "./types";

export interface ChartLegendItem extends ChartSeries {
  value?: ReactNode;
}

export interface ChartLegendProps extends HTMLAttributes<HTMLUListElement> {
  items: ChartLegendItem[];
}

export const ChartLegend = ({ className, items, ...props }: ChartLegendProps) => (
  <ul
    {...props}
    className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-body-md text-muted", className)}
    data-slot="chart-legend"
  >
    {items.map((item) => (
      <li className="flex items-center gap-1.5" key={item.key}>
        <span aria-hidden={true} className={cn("h-0.5 w-3 rounded-full", item.className)} />
        {item.label}
        {item.value !== undefined && (
          <span className="text-default tabular-nums">{item.value}</span>
        )}
      </li>
    ))}
  </ul>
);
