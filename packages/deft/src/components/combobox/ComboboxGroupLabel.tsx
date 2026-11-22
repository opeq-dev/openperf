import { Combobox as BaseCombobox } from "@base-ui/react/combobox";

import { overlayGroupLabelClassName } from "../../libs/overlay";
import { mergeClassName } from "../../libs/tailwind";

export const ComboboxGroupLabel = ({ className, ...props }: BaseCombobox.GroupLabel.Props) => (
  <BaseCombobox.GroupLabel
    {...props}
    className={mergeClassName(overlayGroupLabelClassName, className)}
  />
);
