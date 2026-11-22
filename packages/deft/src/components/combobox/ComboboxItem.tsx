import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { type Icon, IconCheck } from "@tabler/icons-react";
import type { ReactNode } from "react";

import { cn, mergeClassName } from "../../libs/tailwind";
import { menuItemStyles } from "../menu";

export interface ComboboxItemProps extends Omit<BaseCombobox.Item.Props, "children"> {
  children?: ReactNode;
  icon?: Icon;
  indicator?: "check" | "checkbox";
  trailing?: ReactNode;
}

export const ComboboxItem = ({
  children,
  className,
  icon: Icon,
  indicator = "check",
  trailing,
  ...props
}: ComboboxItemProps) => {
  const slots = menuItemStyles();

  return (
    <BaseCombobox.Item
      {...props}
      className={mergeClassName(slots.base(), className)}
      data-slot="combobox-item"
    >
      {indicator === "checkbox" && (
        <span
          aria-hidden={true}
          className={cn(
            "flex size-3.5 shrink-0 items-center justify-center bg-default text-on-accent ring-1 ring-control ring-inset",
            "rounded-[4px]",
            "group-data-selected/menu-item:bg-accent",
            "group-data-selected/menu-item:ring-0",
          )}
        >
          <IconCheck
            className={cn(
              "hidden size-2.5!",
              "stroke-[2.5]",
              "group-data-selected/menu-item:block",
            )}
          />
        </span>
      )}
      {Icon && <Icon aria-hidden={true} className={slots.icon()} />}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {trailing && <span className={slots.trailing()}>{trailing}</span>}
      {indicator === "check" && (
        <BaseCombobox.ItemIndicator className="ml-auto flex pl-2 text-accent">
          <IconCheck className="stroke-2" />
        </BaseCombobox.ItemIndicator>
      )}
    </BaseCombobox.Item>
  );
};
