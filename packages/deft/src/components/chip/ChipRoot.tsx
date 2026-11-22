import { Toggle as BaseToggle } from "@base-ui/react/toggle";

import { cn, mergeClassName } from "../../libs/tailwind";

export interface ChipProps extends BaseToggle.Props {}

export const Chip = ({ className, ...props }: ChipProps) => (
  <BaseToggle
    {...props}
    className={mergeClassName(
      cn(
        "inline-flex h-chip shrink-0 cursor-pointer items-center gap-1 rounded-sm bg-control px-2 text-body-md font-medium whitespace-nowrap text-secondary transition-colors duration-150 outline-none",
        "hover:bg-control-pressed",
        "hover:text-default",
        "data-pressed:bg-inverse",
        "data-pressed:text-on-inverse",
        "focus-visible:ring-2",
        "focus-visible:ring-accent",
        "focus-visible:ring-offset-1",
        "focus-visible:ring-offset-ground",
        "disabled:pointer-events-none",
        "disabled:opacity-50",
        "[&_.tabler-icon]:size-3",
      ),
      className,
    )}
    data-slot="chip"
  />
);
