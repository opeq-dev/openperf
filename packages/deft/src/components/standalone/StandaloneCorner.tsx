import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const StandaloneCorner = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn("absolute top-3 right-3", className)}
    data-slot="standalone-corner"
  />
);
