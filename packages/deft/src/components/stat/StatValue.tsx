import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const StatValue = ({ className, ...props }: HTMLAttributes<HTMLElement>) => (
  <dd
    {...props}
    className={cn("flex items-baseline gap-1.5 font-medium text-default tabular-nums", className)}
    data-slot="stat-value"
  />
);
