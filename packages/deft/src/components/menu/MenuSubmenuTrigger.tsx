import { Menu as BaseMenu } from "@base-ui/react/menu";
import { IconChevronRight } from "@tabler/icons-react";

import { cn, mergeClassName } from "../../libs/tailwind";
import { MenuItemContent, type MenuItemContentProps } from "./MenuItemContent";
import { menuItemStyles } from "./menuItemStyles";

export interface MenuSubmenuTriggerProps
  extends Omit<BaseMenu.SubmenuTrigger.Props, "children">, Omit<MenuItemContentProps, "trailing"> {}

export const MenuSubmenuTrigger = ({
  children,
  className,
  description,
  ...props
}: MenuSubmenuTriggerProps) => (
  <BaseMenu.SubmenuTrigger
    {...props}
    className={mergeClassName(
      cn(menuItemStyles().base(), "data-popup-open:bg-control-hover"),
      className,
    )}
  >
    <MenuItemContent
      description={description}
      trailing={<IconChevronRight className="text-subtle" />}
    >
      {children}
    </MenuItemContent>
  </BaseMenu.SubmenuTrigger>
);
