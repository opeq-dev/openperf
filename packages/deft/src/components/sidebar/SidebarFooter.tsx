import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const SidebarFooter = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn("mt-auto flex flex-col gap-px pt-2", className)}
    data-slot="sidebar-footer"
  />
);
