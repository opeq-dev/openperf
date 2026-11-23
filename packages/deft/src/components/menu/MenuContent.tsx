import { Menu as BaseMenu } from "@base-ui/react/menu";

import { overlayPopupClassName, overlayPositionerClassName } from "../../libs/overlay";
import { cn, mergeClassName } from "../../libs/tailwind";

export interface MenuContentProps extends BaseMenu.Popup.Props {
  align?: BaseMenu.Positioner.Props["align"];
  container?: BaseMenu.Portal.Props["container"];
  side?: BaseMenu.Positioner.Props["side"];
  sideOffset?: BaseMenu.Positioner.Props["sideOffset"];
}

export const MenuContent = ({
  align = "start",
  className,
  container,
  side,
  sideOffset = 4,
  ...props
}: MenuContentProps) => (
  <BaseMenu.Portal container={container}>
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
