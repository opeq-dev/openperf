import type { ReactNode } from "react";

import type { ChartContextValue } from "./types";

interface ChartYAxisProps {
  format: (value: number) => ReactNode;
  height?: number;
  ticks: number[];
  y: ChartContextValue["y"];
}

export const ChartYAxis = ({ format, height, ticks, y }: ChartYAxisProps) => (
  <div aria-hidden={true} className="relative w-11 shrink-0" style={{ height }}>
    {ticks.map((tick) => (
      <span
        className="absolute right-0 -translate-y-1/2 whitespace-nowrap tabular-nums"
        key={tick}
        style={{ top: y(tick) }}
      >
        {format(tick)}
      </span>
    ))}
  </div>
);
