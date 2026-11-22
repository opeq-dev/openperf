import { use } from "react";

import { buildAreaPath } from "../../libs/line";
import { ChartContext } from "./ChartContext";
import type { ChartDatum, ChartSeries } from "./types";

export interface ChartStackedAreaProps {
  series: Omit<ChartSeries, "label">[];
}

const sumLayers = (datum: ChartDatum, keys: string[]) => {
  const values = keys.map((key) => datum[key]);

  return values.every((value) => value === null || value === undefined)
    ? null
    : values.reduce<number>((total, value) => total + (value ?? 0), 0);
};

export const ChartStackedArea = ({ series }: ChartStackedAreaProps) => {
  const { curve, data, height, y } = use(ChartContext);
  const base = Math.max(...y.range());

  return (
    <svg
      aria-hidden={true}
      className="absolute inset-0 size-full overflow-visible"
      data-slot="chart-stacked-area"
      preserveAspectRatio="none"
      viewBox={`0 0 ${Math.max(data.length, 1)} ${height}`}
    >
      {series
        .map((item, position) => ({
          item,
          keys: series.slice(0, position + 1).map((layer) => layer.key),
        }))
        .toReversed()
        .map(({ item, keys }) => (
          <path
            className={item.className}
            d={buildAreaPath({
              base,
              curve,
              points: data.map((datum, index) => {
                const total = sumLayers(datum, keys);
                return total === null ? null : { x: index + 0.5, y: y(total) };
              }),
            })}
            key={item.key}
          />
        ))}
    </svg>
  );
};
