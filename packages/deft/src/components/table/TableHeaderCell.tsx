import { IconArrowDown, IconArrowUp } from "@tabler/icons-react";
import type { ThHTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export interface TableHeaderCellProps extends Omit<
  ThHTMLAttributes<HTMLTableCellElement>,
  "align"
> {
  align?: "end" | "start";
  onSort?: () => void;
  priority?: "high" | "low" | "medium";
  sort?: "ascending" | "descending";
}

export const TableHeaderCell = ({
  align = "start",
  children,
  className,
  onSort,
  priority,
  sort,
  ...props
}: TableHeaderCellProps) => (
  <th
    aria-sort={sort}
    scope="col"
    {...props}
    className={cn(
      "flex min-w-0 items-center text-left font-normal",
      align === "end" && "justify-end text-right",
      priority === "low" && "@max-table-compact:hidden",
      className,
    )}
    data-slot="table-header-cell"
  >
    {onSort ? (
      <button
        className={cn(
          "-mx-1 inline-flex cursor-pointer items-center gap-1 rounded-xs px-1 outline-none",
          "hover:text-default",
          "focus-visible:ring-2",
          "focus-visible:ring-accent",
          sort && "text-default",
        )}
        onClick={onSort}
        type="button"
      >
        {children}
        {sort === "ascending" && <IconArrowUp className="size-3" />}
        {sort === "descending" && <IconArrowDown className="size-3" />}
      </button>
    ) : (
      children
    )}
  </th>
);
