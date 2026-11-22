import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const SectionMeta = ({ className, ...props }: HTMLAttributes<HTMLSpanElement>) => (
  <span
    {...props}
    className={cn("text-body-md text-muted tabular-nums", className)}
    data-slot="section-meta"
  />
);
