import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { use } from "react";

import {
  overlayPopupClassName,
  overlayPositionerClassName,
  PortalContainerContext,
} from "../../libs/overlay";
import { cn, mergeClassName } from "../../libs/tailwind";

export interface ComboboxContentProps extends BaseCombobox.Popup.Props {
  align?: BaseCombobox.Positioner.Props["align"];
}

export const ComboboxContent = ({ align = "start", className, ...props }: ComboboxContentProps) => (
  <BaseCombobox.Portal container={use(PortalContainerContext)}>
    <BaseCombobox.Positioner align={align} className={overlayPositionerClassName} sideOffset={4}>
      <BaseCombobox.Popup
        {...props}
        className={mergeClassName(cn(overlayPopupClassName, "w-70"), className)}
        data-slot="combobox-content"
      />
    </BaseCombobox.Positioner>
  </BaseCombobox.Portal>
);
