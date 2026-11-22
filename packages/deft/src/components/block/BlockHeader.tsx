import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const BlockHeader = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn("flex min-h-control-sm flex-wrap items-center gap-x-2 gap-y-1", className)}
    data-slot="block-header"
  />
);
