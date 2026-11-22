import { use } from "react";

import { cn } from "../../libs/tailwind";
import { ChartContext } from "./ChartContext";
import type { ChartSeries } from "./types";

export interface ChartColumnsProps {
  getClassName?: (index: number, key: string) => string | undefined;
  partial?: boolean;
  series: Omit<ChartSeries, "label">[];
}

const RADIUS = 3;

export const ChartColumns = ({ getClassName, partial = false, series }: ChartColumnsProps) => {
  const { data, hoverIndex, stacked, y } = use(ChartContext);

  return (
    <div aria-hidden={true} className="absolute inset-0 flex" data-slot="chart-columns">
      {data.map((datum, index) => {
        const positive = series.filter((item) => (datum[item.key] ?? 0) > 0);
        const segments = positive.map((item, position) => {
          const value = datum[item.key] ?? 0;
          const below = positive
            .slice(0, position)
            .reduce((sum, previous) => sum + (datum[previous.key] ?? 0), 0);
          const bottom = y(stacked ? below : 0);
          const top = y(stacked ? below + value : value);

          return {
            className: getClassName?.(index, item.key) ?? item.className,
            height: Math.max(bottom - top, 1),
            key: item.key,
            rounded: !stacked || position === positive.length - 1,
            top,
          };
        });

        return (
          <div
            className={cn(
              "flex min-w-0 flex-1 justify-center gap-0.5 px-px transition-opacity duration-100",
              hoverIndex === index && "opacity-75",
              partial && index === data.length - 1 && "opacity-40",
            )}
            data-slot="chart-bucket"
            key={datum.time}
          >
            {(stacked ? [segments] : segments.map((segment) => [segment])).map((column) => (
              <svg
                className="h-full max-w-6 min-w-px flex-1 overflow-visible"
                key={column.map((segment) => segment.key).join()}
              >
                {column.map((segment) => {
                  const radius = segment.rounded ? Math.min(RADIUS, segment.height) : 0;

                  return (
                    <svg
                      className={segment.className}
                      height={segment.height}
                      key={segment.key}
                      width="100%"
                      y={segment.top}
                    >
                      <rect height={segment.height + radius} rx={radius} width="100%" />
                    </svg>
                  );
                })}
              </svg>
            ))}
          </div>
        );
      })}
    </div>
  );
};
