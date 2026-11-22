import type { HTMLAttributes, Ref } from "react";

import { cn } from "../../libs/tailwind";
import { tableFocusAttribute } from "./constants";
import { handleRowKeyDown, handleRowSelectionKeyDown } from "./libs";
import { tableRowStyles } from "./tableRowStyles";

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  interactive?: boolean;
  ref?: Ref<HTMLTableRowElement>;
  selected?: boolean;
}

export const TableRow = ({
  className,
  interactive,
  onClick,
  onKeyDown,
  selected,
  ...props
}: TableRowProps) => (
  <tr
    {...props}
    {...(onClick && { [tableFocusAttribute]: "", tabIndex: 0 })}
    className={cn(tableRowStyles({ interactive: interactive ?? Boolean(onClick) }), className)}
    data-selected={selected ? "" : undefined}
    data-slot="table-row"
    onClick={onClick}
    onKeyDown={(event) => {
      onKeyDown?.(event);

      if (onClick && event.key === "Enter" && event.target === event.currentTarget) {
        event.currentTarget.click();
      }

      handleRowSelectionKeyDown(event);
      handleRowKeyDown(event);
    }}
  />
);
