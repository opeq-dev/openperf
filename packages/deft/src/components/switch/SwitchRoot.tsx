import { Switch as BaseSwitch } from "@base-ui/react/switch";

import { cn } from "../../libs/tailwind";

export interface SwitchProps extends BaseSwitch.Root.Props {}

export const Switch = ({ className, ...props }: SwitchProps) => (
  <BaseSwitch.Root
    {...props}
    className={cn(
      "inline-flex h-4.5 w-8 shrink-0 cursor-pointer items-center rounded-full bg-chart-bar p-0.5 transition-colors duration-150 outline-none",
      "hover:bg-chart-line-muted",
      "data-checked:bg-accent",
      "data-checked:hover:bg-accent-hover",
      "focus-visible:ring-2",
      "focus-visible:ring-accent",
      "focus-visible:ring-offset-1",
      "focus-visible:ring-offset-ground",
      "data-disabled:pointer-events-none",
      "data-disabled:opacity-50",
      className,
    )}
    data-slot="switch"
  >
    <BaseSwitch.Thumb
      className={cn(
        "size-3.5 rounded-full bg-default shadow-raised transition-transform duration-150 ease-out-smooth",
        "dark:bg-inverse",
        "data-checked:translate-x-3.5",
      )}
    />
  </BaseSwitch.Root>
);
