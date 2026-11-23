import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { use } from "react";

import { overlayPositionerClassName, PortalContainerContext } from "../../libs/overlay";
import { cn } from "../../libs/tailwind";

export interface TooltipContentProps extends BaseTooltip.Popup.Props {
  align?: BaseTooltip.Positioner.Props["align"];
  side?: BaseTooltip.Positioner.Props["side"];
}

export const TooltipContent = ({ align, className, side, ...props }: TooltipContentProps) => (
  <BaseTooltip.Portal container={use(PortalContainerContext)}>
    <BaseTooltip.Positioner
      align={align}
      className={overlayPositionerClassName}
      side={side}
      sideOffset={6}
    >
      <BaseTooltip.Popup
        {...props}
        className={cn(
          "max-w-xs rounded-md bg-overlay px-2 py-1 text-body-md text-default shadow-popover duration-100 outline-none",
          "origin-(--transform-origin)",
          "transition-[scale,opacity]",
          "data-starting-style:scale-98",
          "data-starting-style:opacity-0",
          "data-ending-style:opacity-0",
          className,
        )}
        data-slot="tooltip-content"
      />
    </BaseTooltip.Positioner>
  </BaseTooltip.Portal>
);
