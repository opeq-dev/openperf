import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const SidebarCaption = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn("px-2.5 pt-3.5 pb-1 text-body-md font-medium text-subtle", className)}
    data-slot="sidebar-caption"
  />
);
