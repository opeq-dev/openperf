import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const SectionActions = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn("ml-auto flex items-center gap-1 text-body-md", className)}
    data-slot="section-actions"
  />
);
