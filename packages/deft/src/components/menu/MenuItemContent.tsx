import type { ReactNode } from "react";

import { menuItemStyles } from "./menuItemStyles";

export interface MenuItemContentProps {
  children?: ReactNode;
  description?: ReactNode;
  trailing?: ReactNode;
}

export const MenuItemContent = ({ children, description, trailing }: MenuItemContentProps) => {
  const slots = menuItemStyles();

  return (
    <>
      <span className={slots.label()}>
        <span className="flex min-w-0 items-center gap-2 truncate" data-slot="menu-item-content">
          {children}
        </span>
        {description && <span className={slots.description()}>{description}</span>}
      </span>
      {trailing && <span className={slots.trailing()}>{trailing}</span>}
    </>
  );
};
