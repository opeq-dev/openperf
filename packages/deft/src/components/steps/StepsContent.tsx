import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const StepsContent = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div {...props} className={cn("col-start-2 min-w-0", className)} data-slot="steps-content" />
);
