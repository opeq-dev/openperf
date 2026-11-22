import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const StandaloneHeader = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn("flex items-center justify-between gap-3", className)}
    data-slot="standalone-header"
  />
);
