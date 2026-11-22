import { tv } from "../../libs/tailwind";
import { tableGridClassName, tableStackedRowClassName } from "./constants";

export const tableRowStyles = tv({
  base: [
    tableGridClassName,
    tableStackedRowClassName,
    "rounded-sm outline-none",
    "min-h-(--table-row-height)",
    "focus-visible:ring-2",
    "focus-visible:ring-accent",
    "focus-visible:ring-inset",
    "has-[[data-table-focus]:focus-visible]:ring-2",
    "has-[[data-table-focus]:focus-visible]:ring-accent",
    "has-[[data-table-focus]:focus-visible]:ring-inset",
    "data-selected:bg-accent-subtle",
  ],
  variants: {
    interactive: {
      true: ["cursor-pointer", "hover:bg-control-hover"],
    },
  },
});
