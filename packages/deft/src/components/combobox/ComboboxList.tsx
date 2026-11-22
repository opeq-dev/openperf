import { Combobox as BaseCombobox } from "@base-ui/react/combobox";

import { cn, mergeClassName } from "../../libs/tailwind";

export const ComboboxList = ({ className, ...props }: BaseCombobox.List.Props) => (
  <BaseCombobox.List
    {...props}
    className={mergeClassName(
      cn("flex max-h-72 flex-col gap-px overflow-y-auto overscroll-contain", "empty:hidden"),
      className,
    )}
    data-slot="combobox-list"
  />
);
