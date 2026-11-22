import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const StatGroup = ({ className, ...props }: HTMLAttributes<HTMLDListElement>) => (
  <dl
    {...props}
    className={cn("flex flex-wrap gap-x-4 gap-y-1 text-body-md", className)}
    data-slot="stat-group"
  />
);
