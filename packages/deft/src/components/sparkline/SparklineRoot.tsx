import type { SVGAttributes } from "react";
import { type VariantProps } from "tailwind-variants";

import { buildAreaPath, buildLinePath, type LineCurve } from "../../libs/line";
import { cn, tv } from "../../libs/tailwind";

export interface SparklineProps
  extends Omit<SVGAttributes<SVGSVGElement>, "values">, VariantProps<typeof sparklineStyles> {
  area?: boolean;
  curve?: LineCurve;
  partial?: boolean;
  tail?: number;
  values: (null | number)[];
}

const sparklineStyles = tv({
  slots: {
    root: "shrink-0 overflow-visible",
    line: "fill-none",
    area: "stroke-none",
  },
  variants: {
    size: {
      sm: { root: "h-4 w-16" },
      fill: { root: "h-7 w-full" },
      cover: { root: "size-full" },
    },
    tone: {
      trend: { line: "stroke-chart-trend", area: "fill-chart-trend" },
      muted: { line: "stroke-chart-line-muted", area: "fill-chart-line-muted" },
      story: { line: "stroke-chart-line", area: "fill-chart-line" },
      warning: { line: "stroke-chart-warning", area: "fill-chart-warning" },
      danger: { line: "stroke-chart-danger", area: "fill-chart-danger" },
    },
  },
  defaultVariants: {
    size: "sm",
    tone: "trend",
  },
});

export const Sparkline = ({
  area = false,
  className,
  curve = "monotone",
  partial = false,
  size,
  tail = 0,
  tone,
  values,
  ...props
}: SparklineProps) => {
  const slots = sparklineStyles({ size, tone });
  const max = Math.max(...values.filter((value) => value !== null), 1);
  const points = values.map((value, index) =>
    value === null
      ? null
      : { x: (index / Math.max(values.length - 1, 1)) * 100, y: 100 - (value / max) * 100 },
  );
  const tailStart = Math.max(0, Math.floor((points.length - 1) * (1 - tail)));
  const solidEnd = partial ? points.length - 2 : points.length - 1;

  return (
    <svg
      aria-hidden={true}
      preserveAspectRatio="none"
      viewBox="0 0 100 100"
      {...props}
      className={cn(slots.root(), className)}
      data-slot="sparkline"
    >
      {area && (
        <path
          className={slots.area()}
          d={buildAreaPath({ base: 100, curve, points })}
          fillOpacity={0.12}
        />
      )}
      <path
        className={slots.line()}
        d={buildLinePath({ curve, points, to: solidEnd })}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
      {partial && (
        <path
          className={slots.line()}
          d={buildLinePath({ curve, from: solidEnd, points })}
          strokeDasharray="2 3"
          strokeLinecap="round"
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
        />
      )}
      {tail > 0 && (
        <path
          className="fill-none stroke-accent"
          d={buildLinePath({ curve, from: tailStart, points, to: solidEnd })}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
};
