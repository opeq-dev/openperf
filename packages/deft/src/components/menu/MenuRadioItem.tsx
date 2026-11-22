import { Menu as BaseMenu } from "@base-ui/react/menu";
import { IconCheck } from "@tabler/icons-react";
import { type VariantProps } from "tailwind-variants";

import { mergeClassName } from "../../libs/tailwind";
import { MenuItemContent, type MenuItemContentProps } from "./MenuItemContent";
import { menuItemStyles } from "./menuItemStyles";

export interface MenuRadioItemProps
  extends
    Omit<BaseMenu.RadioItem.Props, "children">,
    Omit<MenuItemContentProps, "trailing">,
    Pick<VariantProps<typeof menuItemStyles>, "size"> {}

export const MenuRadioItem = ({
  children,
  className,
  description,
  size,
  ...props
}: MenuRadioItemProps) => (
  <BaseMenu.RadioItem
    {...props}
    className={mergeClassName(menuItemStyles({ size }).base(), className)}
    data-slot="menu-radio-item"
  >
    <MenuItemContent
      description={description}
      trailing={
        <BaseMenu.RadioItemIndicator className="flex text-accent">
          <IconCheck className="stroke-2" />
        </BaseMenu.RadioItemIndicator>
      }
    >
      {children}
    </MenuItemContent>
  </BaseMenu.RadioItem>
);
