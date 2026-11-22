import { Menu as BaseMenu } from "@base-ui/react/menu";
import { IconCheck } from "@tabler/icons-react";
import { type VariantProps } from "tailwind-variants";

import { cn, mergeClassName } from "../../libs/tailwind";
import { MenuItemContent, type MenuItemContentProps } from "./MenuItemContent";
import { menuItemStyles } from "./menuItemStyles";

export interface MenuCheckboxItemProps
  extends
    MenuItemContentProps,
    Omit<BaseMenu.CheckboxItem.Props, "children">,
    Pick<VariantProps<typeof menuItemStyles>, "size"> {}

export const MenuCheckboxItem = ({
  children,
  className,
  description,
  size,
  trailing,
  ...props
}: MenuCheckboxItemProps) => (
  <BaseMenu.CheckboxItem
    closeOnClick={false}
    {...props}
    className={mergeClassName(menuItemStyles({ size }).base(), className)}
    data-slot="menu-checkbox-item"
  >
    <span
      aria-hidden={true}
      className={cn(
        "flex size-3.5 shrink-0 items-center justify-center bg-default text-on-accent ring-1 ring-control ring-inset",
        "rounded-[4px]",
        "group-data-checked/menu-item:bg-accent",
        "group-data-checked/menu-item:ring-0",
      )}
    >
      <IconCheck
        className={cn("hidden size-2.5!", "stroke-[2.5]", "group-data-checked/menu-item:block")}
      />
    </span>
    <MenuItemContent description={description} trailing={trailing}>
      {children}
    </MenuItemContent>
  </BaseMenu.CheckboxItem>
);
