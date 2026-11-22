import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const BreadcrumbCurrent = ({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) => (
  <li aria-current="page" className="flex min-w-0 items-center gap-1">
    <h1
      {...props}
      className={cn("truncate text-default", className)}
      data-slot="breadcrumb-current"
    >
      {children}
    </h1>
  </li>
);
