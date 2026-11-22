import { Popover as BasePopover } from "@base-ui/react/popover";

import { PopoverContent } from "./PopoverContent";
import { PopoverDescription } from "./PopoverDescription";
import { PopoverTitle } from "./PopoverTitle";

export const Popover = {
  ...BasePopover,
  Content: PopoverContent,
  Description: PopoverDescription,
  Title: PopoverTitle,
} as const;
