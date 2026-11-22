import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const FilterBarControls = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn(
      "flex min-w-60 flex-1 flex-wrap items-center gap-2",
      "[&>[data-slot=input]]:min-w-60",
      "[&>[data-slot=input]]:flex-1",
      className,
    )}
    data-slot="filter-bar-controls"
  />
);
