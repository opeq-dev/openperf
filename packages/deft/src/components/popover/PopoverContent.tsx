import { Popover as BasePopover } from "@base-ui/react/popover";
import { use } from "react";

import {
  overlayPopupClassName,
  overlayPositionerClassName,
  PortalContainerContext,
} from "../../libs/overlay";
import { cn } from "../../libs/tailwind";

export interface PopoverContentProps extends BasePopover.Popup.Props {
  align?: BasePopover.Positioner.Props["align"];
  side?: BasePopover.Positioner.Props["side"];
}

export const PopoverContent = ({
  align = "start",
  className,
  side,
  ...props
}: PopoverContentProps) => (
  <BasePopover.Portal container={use(PortalContainerContext)}>
    <BasePopover.Positioner
      align={align}
      className={overlayPositionerClassName}
      side={side}
      sideOffset={4}
    >
      <BasePopover.Popup
        {...props}
        className={cn(overlayPopupClassName, "gap-1 p-3", className)}
        data-slot="popover-content"
      />
    </BasePopover.Positioner>
  </BasePopover.Portal>
);
