import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const ListHeader = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn("flex min-w-0 flex-1 flex-col gap-0.5", className)}
    data-slot="list-header"
  />
);
