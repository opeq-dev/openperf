import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../../libs/tailwind";

export interface PropertyRootProps extends HTMLAttributes<HTMLDivElement> {
  icon: ReactNode;
  meta?: ReactNode;
}

export const PropertyRoot = ({ children, className, icon, meta, ...props }: PropertyRootProps) => (
  <div
    {...props}
    className={cn(
      "flex h-control-md min-w-0 items-center gap-1.5 px-2.5 text-body-md font-medium text-secondary",
      className,
    )}
    data-slot="property"
  >
    <span className={cn("-ml-1 flex shrink-0 text-icon", "[&>svg]:size-4")}>{icon}</span>
    <span className="min-w-0 flex-1 truncate">{children}</span>
    {meta && (
      <span className="ml-2 shrink-0 font-normal text-muted tabular-nums" data-slot="property-meta">
        {meta}
      </span>
    )}
  </div>
);
