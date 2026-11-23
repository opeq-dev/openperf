import { Select as BaseSelect } from "@base-ui/react/select";
import { use } from "react";

import {
  overlayPopupClassName,
  overlayPositionerClassName,
  PortalContainerContext,
} from "../../libs/overlay";
import { cn, mergeClassName } from "../../libs/tailwind";

export interface SelectContentProps extends BaseSelect.Popup.Props {
  align?: BaseSelect.Positioner.Props["align"];
}

export const SelectContent = ({
  align = "start",
  children,
  className,
  ...props
}: SelectContentProps) => (
  <BaseSelect.Portal container={use(PortalContainerContext)}>
    <BaseSelect.Positioner
      align={align}
      alignItemWithTrigger={false}
      className={overlayPositionerClassName}
      sideOffset={4}
    >
      <BaseSelect.Popup
        {...props}
        className={mergeClassName(cn(overlayPopupClassName, "min-w-(--anchor-width)"), className)}
        data-slot="select-content"
      >
        <BaseSelect.List
          className={cn(
            "flex flex-col gap-px overflow-y-auto overscroll-contain",
            "max-h-(--available-height)",
          )}
        >
          {children}
        </BaseSelect.List>
      </BaseSelect.Popup>
    </BaseSelect.Positioner>
  </BaseSelect.Portal>
);
