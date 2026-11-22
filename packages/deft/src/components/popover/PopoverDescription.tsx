import { Popover as BasePopover } from "@base-ui/react/popover";

import { cn } from "../../libs/tailwind";

export const PopoverDescription = ({ className, ...props }: BasePopover.Description.Props) => (
  <BasePopover.Description {...props} className={cn("text-body-md text-muted", className)} />
);
