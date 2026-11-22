import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";
import { tableGridClassName } from "./constants";

export const TableHeader = ({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) => (
  <thead {...props} className={cn("block", "@max-table-stacked:hidden")} data-slot="table-header">
    <tr className={cn(tableGridClassName, "h-control-md text-body-md text-subtle", className)}>
      {children}
    </tr>
  </thead>
);
