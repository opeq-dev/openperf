import { use } from "react";

import { buildLinePath } from "../../libs/line";
import { cn } from "../../libs/tailwind";
import { ChartContext } from "./ChartContext";

export interface ChartLineProps {
  dataKey: string;
  tail?: number;
  tone?: "danger" | "muted" | "previous" | "story" | "trend" | "warning";
}

const TONES = {
  danger: "stroke-chart-danger",
  muted: "stroke-chart-line-muted",
  previous: "stroke-chart-line-muted",
  story: "stroke-chart-line",
  trend: "stroke-chart-trend",
  warning: "stroke-chart-warning",
} as const;

export const ChartLine = ({ dataKey, tail = 0, tone = "story" }: ChartLineProps) => {
  const { curve, data, height, y } = use(ChartContext);
  const points = data.map((datum, index) => {
    const value = datum[dataKey];
    return typeof value === "number" ? { x: index + 0.5, y: y(value) } : null;
  });
  const tailStart = Math.max(0, Math.floor((points.length - 1) * (1 - tail)));

  return (
    <svg
      aria-hidden={true}
      className="absolute inset-0 size-full overflow-visible"
      data-slot="chart-line"
      preserveAspectRatio="none"
      viewBox={`0 0 ${Math.max(data.length, 1)} ${height}`}
    >
      <path
        className={cn("fill-none", TONES[tone])}
        d={buildLinePath({ curve, points })}
        strokeDasharray={tone === "previous" ? "3 3" : undefined}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={tone === "previous" ? 1.25 : 2}
        vectorEffect="non-scaling-stroke"
      />
      {tail > 0 && (
        <path
          className="fill-none stroke-accent"
          d={buildLinePath({ curve, from: tailStart, points })}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
};
