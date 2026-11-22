import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const FilterBarRoot = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn("flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2", className)}
    data-slot="filter-bar"
  />
);
