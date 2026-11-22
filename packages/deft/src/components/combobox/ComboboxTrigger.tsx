import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { IconChevronDown } from "@tabler/icons-react";
import { type VariantProps } from "tailwind-variants";

import { cn, mergeClassName } from "../../libs/tailwind";
import { buttonStyles } from "../button";

export interface ComboboxTriggerProps
  extends Pick<VariantProps<typeof buttonStyles>, "size" | "variant">, BaseCombobox.Trigger.Props {}

export const ComboboxTrigger = ({
  children,
  className,
  size,
  variant,
  ...props
}: ComboboxTriggerProps) => (
  <BaseCombobox.Trigger
    {...props}
    className={mergeClassName(
      cn(buttonStyles({ size, variant }).base(), "data-popup-open:bg-control-hover"),
      className,
    )}
    data-slot="combobox-trigger"
  >
    {children}
    <IconChevronDown />
  </BaseCombobox.Trigger>
);
