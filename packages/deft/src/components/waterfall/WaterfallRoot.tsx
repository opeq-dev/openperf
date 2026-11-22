import type { CSSProperties, HTMLAttributes } from "react";

import { useElementSize } from "../../hooks";
import { cn } from "../../libs/tailwind";
import { getWaterfallTicks } from "./libs";
import { useWaterfallNavigation } from "./useWaterfallNavigation";
import { WaterfallContext } from "./WaterfallContext";

export interface WaterfallRootProps extends HTMLAttributes<HTMLDivElement> {
  density?: "flat" | "tree";
  duration: number;
  nameWidth?: number;
}

export const WaterfallRoot = ({
  children,
  className,
  density = "tree",
  duration,
  nameWidth = 300,
  style,
  ...props
}: WaterfallRootProps) => {
  const navigation = useWaterfallNavigation();
  const [ref, size] = useElementSize<HTMLDivElement>();
  const timelineWidth = Math.max(size.width - Math.min(nameWidth, size.width * 0.6), 0);
  const scaleDuration = Math.max(duration, 1);
  const ticks = getWaterfallTicks({ duration, width: timelineWidth });

  return (
    <WaterfallContext
      value={{ density, duration: scaleDuration, ticks, timelineWidth, ...navigation }}
    >
      <div
        role="tree"
        {...props}
        className={cn("relative flex flex-col text-body-md text-default", className)}
        data-slot="waterfall"
        data-waterfall=""
        ref={ref}
        style={{ "--waterfall-name": `min(${nameWidth}px, 60%)`, ...style } as CSSProperties}
      >
        <div
          aria-hidden={true}
          className={cn(
            "pointer-events-none absolute inset-y-0 right-0",
            "left-(--waterfall-name)",
          )}
        >
          {ticks.map((tick) => (
            <div
              className="absolute inset-y-0 w-px bg-chart-grid"
              key={tick}
              style={{ left: `${(tick / scaleDuration) * 100}%` }}
            />
          ))}
        </div>
        {children}
      </div>
    </WaterfallContext>
  );
};
