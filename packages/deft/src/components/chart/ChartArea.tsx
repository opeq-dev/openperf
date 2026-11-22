import { use } from "react";

import { buildAreaPath } from "../../libs/line";
import { ChartContext } from "./ChartContext";

export interface ChartAreaProps {
  dataKey: string;
  tone?: "danger" | "story" | "warning";
}

const TONES = {
  danger: "fill-chart-danger",
  story: "fill-chart-line",
  warning: "fill-chart-warning",
} as const;

export const ChartArea = ({ dataKey, tone = "story" }: ChartAreaProps) => {
  const { curve, data, height, y } = use(ChartContext);

  return (
    <svg
      aria-hidden={true}
      className="absolute inset-0 size-full overflow-visible"
      data-slot="chart-area"
      preserveAspectRatio="none"
      viewBox={`0 0 ${Math.max(data.length, 1)} ${height}`}
    >
      <path
        className={TONES[tone]}
        d={buildAreaPath({
          base: Math.max(...y.range()),
          curve,
          points: data.map((datum, index) => {
            const value = datum[dataKey];
            return typeof value === "number" ? { x: index + 0.5, y: y(value) } : null;
          }),
        })}
        fillOpacity={0.12}
      />
    </svg>
  );
};
