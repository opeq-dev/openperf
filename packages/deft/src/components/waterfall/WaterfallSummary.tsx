import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export interface WaterfallSummaryProps extends HTMLAttributes<HTMLDivElement> {
  errorAt?: number;
  segments: WaterfallSummarySegment[];
}

export interface WaterfallSummarySegment {
  className?: string;
  duration: number;
  id: string;
}

export const WaterfallSummary = ({
  className,
  errorAt,
  segments,
  ...props
}: WaterfallSummaryProps) => {
  const total = segments.reduce((sum, segment) => sum + segment.duration, 0) || 1;

  return (
    <div
      {...props}
      className={cn("relative flex h-2 gap-0.5", className)}
      data-slot="waterfall-summary"
    >
      {segments.map((segment) => (
        <div
          className={cn(
            "h-full",
            "first:rounded-l-full",
            "last:rounded-r-full",
            segment.className ?? "bg-chart-trend",
          )}
          key={segment.id}
          style={{ flexGrow: segment.duration }}
        />
      ))}
      {errorAt !== undefined && (
        <span
          className={cn(
            "absolute top-1/2 size-3 -translate-1/2 rotate-45 bg-chart-critical ring-2 ring-ground",
            "rounded-[2px]",
          )}
          style={{ left: `${(errorAt / total) * 100}%` }}
        />
      )}
    </div>
  );
};
