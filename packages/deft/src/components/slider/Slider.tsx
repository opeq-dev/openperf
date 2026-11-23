import { Slider as BaseSlider } from "@base-ui/react/slider";
import type { ReactNode } from "react";

import { cn } from "../../libs/tailwind";

export interface SliderProps extends Omit<BaseSlider.Root.Props<number>, "children"> {
  children?: ReactNode;
}

export const Slider = ({ children, className, ...props }: SliderProps) => (
  <BaseSlider.Root
    {...props}
    className={cn("relative min-w-0 flex-1", className)}
    data-slot="slider"
  >
    <BaseSlider.Control className="flex h-control-md w-full cursor-pointer touch-none items-center">
      <BaseSlider.Track className="relative h-1 w-full rounded-full bg-chart-neutral">
        <BaseSlider.Indicator className="rounded-full bg-inverse" />
        {children}
        <BaseSlider.Thumb
          className={cn(
            "size-3 rounded-full bg-inverse ring-2 outline-none",
            "ring-(--bg-default)",
            "has-[:focus-visible]:outline-2",
            "has-[:focus-visible]:outline-offset-2",
            "has-[:focus-visible]:outline-accent",
          )}
        />
      </BaseSlider.Track>
    </BaseSlider.Control>
  </BaseSlider.Root>
);
