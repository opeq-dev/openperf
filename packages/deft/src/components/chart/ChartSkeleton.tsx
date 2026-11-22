import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";
import { Skeleton } from "../skeleton";
import { CHART_HEIGHT } from "./constants";

export interface ChartSkeletonProps extends HTMLAttributes<HTMLDivElement> {
  height?: number;
  timeLabels?: boolean;
  yAxis?: boolean;
}

export const ChartSkeleton = ({
  className,
  height = CHART_HEIGHT,
  timeLabels = true,
  yAxis = true,
  ...props
}: ChartSkeletonProps) => (
  <div
    aria-hidden={true}
    {...props}
    className={cn("flex flex-col gap-2 text-body-sm", className)}
    data-slot="chart-skeleton"
  >
    <div className="flex gap-2">
      {yAxis && (
        <div className="relative w-11 shrink-0" style={{ height }}>
          {["0%", "50%", "100%"].map((top) => (
            <Skeleton.Root
              className="absolute right-0 h-2.5 w-4 -translate-y-1/2"
              key={top}
              style={{ top }}
            />
          ))}
        </div>
      )}
      <Skeleton.Root className="min-w-0 flex-1" style={{ height }} />
    </div>
    {timeLabels && (
      <div className={cn("flex h-lh items-center justify-between", yAxis && "pl-13")}>
        {[0, 1, 2, 3, 4].map((index) => (
          <Skeleton.Root className="h-2.5 w-10" key={index} />
        ))}
      </div>
    )}
  </div>
);
