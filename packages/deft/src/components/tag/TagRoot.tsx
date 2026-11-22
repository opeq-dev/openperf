import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../../libs/tailwind";

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  label?: ReactNode;
}

export const Tag = ({ children, className, label, ...props }: TagProps) => (
  <span
    {...props}
    className={cn(
      "inline-flex h-control-xs max-w-full shrink-0 items-center gap-1.25 rounded-sm bg-control px-1.75 text-body-md text-default",
      "[&_.tabler-icon]:size-3",
      "[&_.tabler-icon]:text-icon",
      className,
    )}
    data-slot="tag"
  >
    {label && <span className="shrink-0 text-muted">{label}</span>}
    <span className="flex min-w-0 items-center gap-1.25 overflow-hidden whitespace-nowrap">
      {children}
    </span>
  </span>
);
