import { Combobox as BaseCombobox } from "@base-ui/react/combobox";

import { cn, mergeClassName } from "../../libs/tailwind";

export const ComboboxEmpty = ({ className, ...props }: BaseCombobox.Empty.Props) => (
  <BaseCombobox.Empty
    {...props}
    className={mergeClassName(cn("px-2 py-3 text-body-md text-muted", "empty:hidden"), className)}
  />
);
