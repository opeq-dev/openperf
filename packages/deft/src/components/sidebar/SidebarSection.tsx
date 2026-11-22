import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const SidebarSection = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn(
      "flex flex-col gap-px",
      "[&:not(:has(>[data-slot=sidebar-caption]))]:pt-2",
      className,
    )}
    data-slot="sidebar-section"
  />
);
