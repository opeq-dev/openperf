import { Select as BaseSelect } from "@base-ui/react/select";

import { overlaySeparatorClassName } from "../../libs/overlay";
import { mergeClassName } from "../../libs/tailwind";

export const SelectSeparator = ({ className, ...props }: BaseSelect.Separator.Props) => (
  <BaseSelect.Separator
    {...props}
    className={mergeClassName(overlaySeparatorClassName, className)}
  />
);
