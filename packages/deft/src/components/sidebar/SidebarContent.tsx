import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const SidebarContent = ({ className, ...props }: HTMLAttributes<HTMLElement>) => (
  <nav
    {...props}
    className={cn("-mx-1 flex min-h-0 flex-1 flex-col gap-px overflow-y-auto px-1", className)}
    data-slot="sidebar-content"
  />
);
