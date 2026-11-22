import type { CSSProperties, TableHTMLAttributes } from "react";
import { type VariantProps } from "tailwind-variants";

import { cn, tv } from "../../libs/tailwind";

export interface TableRootProps
  extends TableHTMLAttributes<HTMLTableElement>, VariantProps<typeof tableRootStyles> {
  columns: string;
  compactColumns?: string;
}

const tableRootStyles = tv({
  base: "flex min-w-0 flex-col gap-px text-body-md text-default",
  variants: {
    density: {
      default: "[--table-row-height:var(--spacing-row)]",
      compact: "[--table-row-height:var(--spacing-row-compact)]",
      dense: "[--table-row-height:var(--spacing-row-dense)]",
    },
  },
  defaultVariants: {
    density: "default",
  },
});

export const TableRoot = ({
  className,
  columns,
  compactColumns,
  density,
  style,
  ...props
}: TableRootProps) => (
  <div className="@container -mx-3 overflow-x-auto px-3" data-slot="table-scroll">
    <table
      {...props}
      className={cn(tableRootStyles({ density }), className)}
      data-slot="table"
      style={
        {
          "--table-columns": columns,
          "--table-columns-compact": compactColumns ?? columns,
          ...style,
        } as CSSProperties
      }
    />
  </div>
);
