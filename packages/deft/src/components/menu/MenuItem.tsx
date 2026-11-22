import { Menu as BaseMenu } from "@base-ui/react/menu";
import { type VariantProps } from "tailwind-variants";

import { mergeClassName } from "../../libs/tailwind";
import { MenuItemContent, type MenuItemContentProps } from "./MenuItemContent";
import { menuItemStyles } from "./menuItemStyles";

export interface MenuItemProps
  extends
    MenuItemContentProps,
    Omit<BaseMenu.Item.Props, "children">,
    VariantProps<typeof menuItemStyles> {}

export const MenuItem = ({
  children,
  className,
  description,
  size,
  tone,
  trailing,
  ...props
}: MenuItemProps) => (
  <BaseMenu.Item
    {...props}
    className={mergeClassName(menuItemStyles({ size, tone }).base(), className)}
    data-slot="menu-item"
  >
    <MenuItemContent description={description} trailing={trailing}>
      {children}
    </MenuItemContent>
  </BaseMenu.Item>
);
