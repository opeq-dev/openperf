import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const BlockActions = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    {...props}
    className={cn(
      "ml-auto flex items-center gap-1 text-body-md",
      "[&>[data-slot=chart-legend]:not(:last-child)]:mr-3",
      className,
    )}
    data-slot="block-actions"
  />
);
