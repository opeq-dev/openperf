import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const BreadcrumbText = ({ className, ...props }: HTMLAttributes<HTMLSpanElement>) => (
  <li className="flex min-w-0">
    <span
      {...props}
      className={cn("font-medium whitespace-nowrap text-muted", className)}
      data-slot="breadcrumb-text"
    />
  </li>
);
