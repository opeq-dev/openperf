import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const ListActions = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn("flex min-w-0 shrink-0 items-center gap-1.5", className)}
    data-slot="list-actions"
  />
);
