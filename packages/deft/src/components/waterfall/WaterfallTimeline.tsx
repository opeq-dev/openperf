import { type ReactNode, use } from "react";
import { type VariantProps } from "tailwind-variants";

import { cn } from "../../libs/tailwind";
import { getWaterfallLabelPlacement } from "./libs";
import type { WaterfallMarker } from "./types";
import { waterfallBarStyles } from "./waterfallBarStyles";
import { WaterfallContext } from "./WaterfallContext";

export interface WaterfallTimelineProps extends VariantProps<typeof waterfallBarStyles> {
  duration: number;
  label?: ReactNode;
  markers?: WaterfallMarker[];
  start: number;
}

export const WaterfallTimeline = ({
  dimmed,
  duration,
  label,
  markers,
  start,
  tone,
}: WaterfallTimelineProps) => {
  const context = use(WaterfallContext);
  const left = (start / context.duration) * 100;
  const end = left + (duration / context.duration) * 100;
  const placement = getWaterfallLabelPlacement({ end, left, width: context.timelineWidth });

  return (
    <div className="relative h-full">
      <div
        className={waterfallBarStyles({ dimmed, tone })}
        style={{ left: `${left}%`, width: `${(duration / context.duration) * 100}%` }}
      />
      {label && placement && (
        <span
          className={cn(
            "absolute top-1/2 -translate-y-1/2 text-body-sm whitespace-nowrap text-subtle tabular-nums transition-opacity duration-300 ease-out-smooth",
            "starting:opacity-0",
            "motion-reduce:transition-none",
            placement === "before" ? "pr-1.5" : "pl-1.5",
          )}
          style={placement === "before" ? { right: `${100 - left}%` } : { left: `${end}%` }}
        >
          {label}
        </span>
      )}
      {markers?.map((marker) => (
        <span
          className={cn(
            "absolute top-1/2 -translate-1/2",
            marker.kind === "log"
              ? "size-2.5 rounded-full bg-chart-line-muted ring-2 ring-ground"
              : "size-2.5 rotate-45 bg-chart-critical ring-2 ring-ground",
            marker.kind === "error" && "rounded-[2px]",
          )}
          key={marker.id}
          style={{ left: `${(marker.at / context.duration) * 100}%` }}
        />
      ))}
    </div>
  );
};
