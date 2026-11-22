import { cn } from "../../libs/tailwind";
import { Checkbox, type CheckboxProps } from "../checkbox";
import { tableAreaClassNames } from "./constants";

export interface TableSelectCellProps extends Omit<CheckboxProps, "size"> {}

export const TableSelectCell = ({ onClick, ...props }: TableSelectCellProps) => (
  <td
    className={cn("relative z-10 flex items-center", tableAreaClassNames.lead)}
    data-slot="table-select-cell"
    data-table-area="lead"
  >
    <Checkbox.Root
      {...props}
      onClick={(event) => {
        event.stopPropagation();
        onClick?.(event);
      }}
    />
  </td>
);
