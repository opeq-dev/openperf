import { Select as BaseSelect } from "@base-ui/react/select";
import { type Icon, IconCheck } from "@tabler/icons-react";
import type { ReactNode } from "react";

import { cn, mergeClassName } from "../../libs/tailwind";
import { menuItemStyles } from "../menu";

export interface SelectItemProps extends Omit<BaseSelect.Item.Props, "children"> {
  children?: ReactNode;
  icon?: Icon;
  media?: ReactNode;
}

export const SelectItem = ({
  children,
  className,
  icon: Icon,
  media,
  ...props
}: SelectItemProps) => {
  const slots = menuItemStyles();

  return (
    <BaseSelect.Item
      {...props}
      className={mergeClassName(cn(slots.base(), "[&_.tabler-icon]:size-4"), className)}
      data-slot="select-item"
    >
      {Icon && <Icon aria-hidden={true} className={slots.icon()} />}
      {media && (
        <span aria-hidden={true} className="-ml-1 flex shrink-0" data-slot="select-item-media">
          {media}
        </span>
      )}
      <BaseSelect.ItemText className="min-w-0 flex-1 truncate">{children}</BaseSelect.ItemText>
      <BaseSelect.ItemIndicator className="ml-auto flex pl-2 text-accent">
        <IconCheck className="stroke-2" />
      </BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
};
