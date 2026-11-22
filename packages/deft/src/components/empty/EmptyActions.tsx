import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const EmptyActions = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn("mt-3 flex items-center gap-2", className)}
    data-slot="empty-actions"
  />
);
