import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const StatLabel = ({ className, ...props }: HTMLAttributes<HTMLElement>) => (
  <dt {...props} className={cn("text-muted", className)} data-slot="stat-label" />
);
