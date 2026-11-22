import { useLingui } from "@lingui/react/macro";
import { type HTMLAttributes, type ReactNode, useState } from "react";

import { useElementSize } from "../../hooks";
import type { LineCurve } from "../../libs/line";
import { cn } from "../../libs/tailwind";
import { ChartContext } from "./ChartContext";
import { ChartYAxis } from "./ChartYAxis";
import { CHART_HEIGHT } from "./constants";
import { buildYScale, getXTickIndices, getYTicks } from "./libs";
import type { ChartDatum } from "./types";

export interface ChartRootProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  children: ReactNode;
  curve?: LineCurve;
  data: ChartDatum[];
  fill?: boolean;
  formatTime?: (time: number) => ReactNode;
  formatValue?: (value: number) => ReactNode;
  height?: number;
  keys: string[];
  scale?: "linear" | "log";
  stacked?: boolean;
  yAxis?: boolean;
  yDomain?: [number, number];
  yTicks?: number[];
}

export const ChartRoot = ({
  children,
  className,
  curve = "monotone",
  data,
  fill = false,
  formatTime,
  formatValue,
  height: minHeight = CHART_HEIGHT,
  keys,
  scale = "linear",
  stacked = false,
  yAxis = true,
  yDomain,
  yTicks,
  ...props
}: ChartRootProps) => {
  const { i18n } = useLingui();
  const [ref, size] = useElementSize<HTMLDivElement>();
  const [hoverIndex, setHoverIndex] = useState<null | number>(null);
  const height = fill ? Math.max(size.height, minHeight) : minHeight;
  const y = buildYScale({ data, domain: yDomain, height, keys, scale, stacked });
  const ticks = yTicks ?? getYTicks(y);
  const band = data.length > 0 ? size.width / data.length : 0;
  const format =
    formatValue ??
    ((value: number) => new Intl.NumberFormat(i18n.locale, { notation: "compact" }).format(value));

  return (
    <figure
      {...props}
      className={cn("flex flex-col gap-2 text-body-sm text-subtle", fill && "flex-1", className)}
      data-slot="chart"
    >
      <div className={cn("flex gap-2", fill && "flex-1")}>
        {yAxis && (
          <ChartYAxis format={format} height={fill ? undefined : height} ticks={ticks} y={y} />
        )}
        <div
          className="relative min-w-0 flex-1"
          ref={ref}
          style={fill ? { minHeight } : { height }}
        >
          <svg aria-hidden={true} className="absolute inset-0 size-full overflow-visible">
            {ticks.map((tick) => (
              <line
                className="stroke-chart-grid"
                key={tick}
                shapeRendering="crispEdges"
                x1={0}
                x2="100%"
                y1={Math.round(y(tick)) + 0.5}
                y2={Math.round(y(tick)) + 0.5}
              />
            ))}
          </svg>
          <ChartContext
            value={{
              band,
              curve,
              data,
              height,
              hoverIndex,
              setHoverIndex,
              stacked,
              width: size.width,
              x: (index) => (index + 0.5) * band,
              y,
            }}
          >
            {children}
          </ChartContext>
        </div>
      </div>
      {formatTime && data.length > 0 && (
        <div
          aria-hidden={true}
          className={cn(
            "flex tabular-nums",
            data.length === 1 ? "justify-center" : "justify-between",
            yAxis && "pl-13",
          )}
        >
          {getXTickIndices(data.length).map((index) => {
            const datum = data[index];

            return <span key={index}>{datum && formatTime(datum.time)}</span>;
          })}
        </div>
      )}
    </figure>
  );
};
