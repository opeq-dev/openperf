import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const MenuFooter = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn("flex items-center justify-between gap-2 px-1 pt-1.5 pb-0.5", className)}
    data-slot="menu-footer"
  />
);
