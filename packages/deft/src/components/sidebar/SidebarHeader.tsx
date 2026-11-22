import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const SidebarHeader = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn("flex items-center gap-2.5 px-1 pb-2", className)}
    data-slot="sidebar-header"
  />
);
