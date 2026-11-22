import type { ReactNode } from "react";

import { cn } from "../../libs/tailwind";
import type { ChartTooltipSeries } from "./ChartTooltip";
import { formatChartValue } from "./libs";
import type { ChartContextValue, ChartDatum } from "./types";

export interface ChartTooltipVisualProps {
  datum: ChartDatum;
  formatTime: (time: number) => ReactNode;
  formatValue: (value: number) => ReactNode;
  left: number;
  series: ChartTooltipSeries[];
  width: number;
  y: ChartContextValue["y"];
}

export const ChartTooltipVisual = ({
  datum,
  formatTime,
  formatValue,
  left,
  series,
  width,
  y,
}: ChartTooltipVisualProps) => (
  <div aria-hidden={true} className="contents">
    <div className="absolute inset-y-0 w-px bg-chart-bar" style={{ left }} />
    {series.map((item) => {
      const value = datum[item.key];

      return (
        item.dot &&
        typeof value === "number" && (
          <div
            className={cn(
              "absolute size-2 -translate-1/2 rounded-full ring-2 ring-ground",
              item.className,
            )}
            key={item.key}
            style={{ left, top: y(value) }}
          />
        )
      );
    })}
    <div
      className={cn(
        "pointer-events-none absolute top-0 z-10 grid min-w-37 items-center gap-x-2 gap-y-1 rounded-md bg-overlay px-2.5 py-2 text-body-md whitespace-nowrap text-secondary shadow-popover",
        series.some((item) => item.note)
          ? "grid-cols-[auto_minmax(0,1fr)_auto_auto]"
          : "grid-cols-[auto_minmax(0,1fr)_auto]",
      )}
      style={left > width * 0.6 ? { right: width - left + 12 } : { left: left + 12 }}
    >
      <span className="col-span-full mb-0.5 font-semibold text-default">
        {formatTime(datum.time)}
      </span>
      {series.map((item) => (
        <span className="contents" key={item.key}>
          <span className={cn("h-0.5 w-3 rounded-full", item.className)} />
          <span className="-ml-1">{item.label}</span>
          {series.some((entry) => entry.note) && (
            <span className="text-right text-muted tabular-nums">{item.note?.(datum)}</span>
          )}
          <span className="text-right font-medium text-default tabular-nums">
            {formatChartValue(datum[item.key], item.formatValue ?? formatValue)}
          </span>
        </span>
      ))}
    </div>
  </div>
);
