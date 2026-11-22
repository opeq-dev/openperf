import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const ListRoot = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn("@container flex min-w-0 flex-col rounded-lg bg-inset p-1", className)}
    data-slot="list"
  />
);
