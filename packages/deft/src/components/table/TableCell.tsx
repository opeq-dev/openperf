import type { ReactNode, TdHTMLAttributes } from "react";
import { type VariantProps } from "tailwind-variants";

import { cn, tv } from "../../libs/tailwind";
import { tableAreaClassNames } from "./constants";

export interface TableCellProps
  extends
    Omit<TdHTMLAttributes<HTMLTableCellElement>, "align">,
    VariantProps<typeof tableCellStyles> {
  area?: keyof typeof tableAreaClassNames;
  label?: ReactNode;
}

const tableCellStyles = tv({
  base: ["flex min-w-0 items-center gap-2", "[&>.tabler-icon]:size-4", "[&>.tabler-icon]:shrink-0"],
  variants: {
    align: {
      start: "",
      end: "justify-end text-right",
    },
    numeric: {
      true: "justify-end text-right tabular-nums",
    },
    truncate: {
      true: "block truncate",
    },
    tone: {
      default: "text-default",
      secondary: "text-secondary",
      muted: "text-muted",
      icon: "text-body-md text-icon",
    },
    weight: {
      regular: "",
      medium: "font-medium",
    },
    priority: {
      high: "",
      medium: "@max-table-stacked:hidden",
      low: "@max-table-compact:hidden",
    },
  },
});

export const TableCell = ({
  align,
  area = "meta",
  children,
  className,
  label,
  numeric,
  priority,
  tone,
  truncate,
  weight,
  ...props
}: TableCellProps) => (
  <td
    {...props}
    className={cn(
      tableCellStyles({ align, numeric, priority, tone, truncate, weight }),
      tableAreaClassNames[area],
      className,
    )}
    data-slot="table-cell"
    data-table-area={area}
  >
    {label !== undefined && (
      <span className={cn("hidden text-subtle", "@max-table-stacked:inline")}>{label}</span>
    )}
    {children}
  </td>
);
