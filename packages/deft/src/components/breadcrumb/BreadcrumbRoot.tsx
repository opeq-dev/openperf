import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export interface BreadcrumbRootProps extends HTMLAttributes<HTMLElement> {}

export const BreadcrumbRoot = ({ children, className, ...props }: BreadcrumbRootProps) => (
  <nav {...props} className={cn("min-w-0", className)} data-slot="breadcrumb">
    <ol className="flex min-w-0 items-center gap-1.5 text-heading-lg">{children}</ol>
  </nav>
);
