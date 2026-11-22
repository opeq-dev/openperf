import { Select as BaseSelect } from "@base-ui/react/select";

import { overlayGroupLabelClassName } from "../../libs/overlay";
import { mergeClassName } from "../../libs/tailwind";

export const SelectGroupLabel = ({ className, ...props }: BaseSelect.GroupLabel.Props) => (
  <BaseSelect.GroupLabel
    {...props}
    className={mergeClassName(overlayGroupLabelClassName, className)}
  />
);
