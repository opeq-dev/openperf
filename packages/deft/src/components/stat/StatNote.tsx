import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const StatNote = ({ className, ...props }: HTMLAttributes<HTMLSpanElement>) => (
  <span {...props} className={cn("font-normal text-muted", className)} data-slot="stat-note" />
);
