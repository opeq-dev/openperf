import { Menu as BaseMenu } from "@base-ui/react/menu";
import { use } from "react";

import {
  overlayPopupClassName,
  overlayPositionerClassName,
  PortalContainerContext,
} from "../../libs/overlay";
import { cn, mergeClassName } from "../../libs/tailwind";

export interface MenuContentProps extends BaseMenu.Popup.Props {
  align?: BaseMenu.Positioner.Props["align"];
  side?: BaseMenu.Positioner.Props["side"];
  sideOffset?: BaseMenu.Positioner.Props["sideOffset"];
}

export const MenuContent = ({
  align = "start",
  className,
  side,
  sideOffset = 4,
  ...props
}: MenuContentProps) => (
  <BaseMenu.Portal container={use(PortalContainerContext)}>
    <BaseMenu.Positioner
      align={align}
      className={overlayPositionerClassName}
      side={side}
      sideOffset={sideOffset}
    >
      <BaseMenu.Popup
        {...props}
        className={mergeClassName(
          cn(
            overlayPopupClassName,
            "min-w-40 overflow-y-auto overscroll-contain",
            "max-h-(--available-height)",
          ),
          className,
        )}
        data-slot="menu-content"
      />
    </BaseMenu.Positioner>
  </BaseMenu.Portal>
);
