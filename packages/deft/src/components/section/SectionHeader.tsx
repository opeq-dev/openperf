import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const SectionHeader = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn("flex min-h-control-md flex-wrap items-center gap-x-2 gap-y-1 px-4", className)}
    data-slot="section-header"
  />
);
