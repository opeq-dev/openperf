import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export const TableBody = ({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) => (
  <tbody {...props} className={cn("flex flex-col gap-px", className)} data-slot="table-body" />
);
