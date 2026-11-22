import { Select as BaseSelect } from "@base-ui/react/select";
import { IconChevronDown } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { type VariantProps } from "tailwind-variants";

import { cn, mergeClassName } from "../../libs/tailwind";
import { buttonStyles } from "../button";

export interface SelectTriggerProps
  extends
    Omit<BaseSelect.Trigger.Props, "children">,
    Pick<VariantProps<typeof buttonStyles>, "size" | "variant"> {
  children?: ReactNode;
  media?: ReactNode;
  placeholder?: ReactNode;
}

export const SelectTrigger = ({
  children,
  className,
  media,
  placeholder,
  size,
  variant,
  ...props
}: SelectTriggerProps) => (
  <BaseSelect.Trigger
    {...props}
    className={mergeClassName(
      cn(buttonStyles({ size, variant }).base(), "data-popup-open:bg-control-hover"),
      className,
    )}
    data-slot="select-trigger"
    data-variant={variant ?? "default"}
  >
    {media && (
      <span aria-hidden={true} className="-ml-1 flex shrink-0" data-slot="select-trigger-media">
        {media}
      </span>
    )}
    {children}
    <BaseSelect.Value className="min-w-0 flex-1 truncate text-start" placeholder={placeholder} />
    <BaseSelect.Icon className="flex text-subtle">
      <IconChevronDown />
    </BaseSelect.Icon>
  </BaseSelect.Trigger>
);
