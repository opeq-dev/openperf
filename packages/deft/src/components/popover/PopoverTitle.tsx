import { Popover as BasePopover } from "@base-ui/react/popover";

import { cn } from "../../libs/tailwind";

export const PopoverTitle = ({ className, ...props }: BasePopover.Title.Props) => (
  <BasePopover.Title
    {...props}
    className={cn("text-body-md font-semibold text-default", className)}
  />
);
