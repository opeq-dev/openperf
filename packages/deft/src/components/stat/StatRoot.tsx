import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const StatRoot = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div {...props} className={cn("flex items-baseline gap-1.5", className)} data-slot="stat" />
);
