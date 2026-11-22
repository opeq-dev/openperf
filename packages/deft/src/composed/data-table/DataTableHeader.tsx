import { useLingui } from "@lingui/react/macro";
import type { RowData } from "@tanstack/react-table";
import type { ReactNode } from "react";

import { Checkbox, Table } from "../../components";
import { dataTableKinds, dataTableSortValues } from "./constants";
import type { DataTableInstance } from "./types";

export interface DataTableHeaderProps<TData extends RowData> {
  expandable: boolean;
  labels: Record<string, ReactNode>;
  selectable: boolean;
  table: DataTableInstance<TData>;
}

export const DataTableHeader = <TData extends RowData>({
  expandable,
  labels,
  selectable,
  table,
}: DataTableHeaderProps<TData>) => {
  const { t } = useLingui();

  return (
    <Table.Header>
      {expandable && <Table.HeaderCell />}
      {selectable && (
        <Table.HeaderCell>
          <Checkbox.Root
            aria-label={t`Select all rows`}
            checked={table.getIsAllRowsSelected()}
            disabled={table.getRowModel().rows.length === 0}
            indeterminate={table.getIsSomeRowsSelected()}
            onCheckedChange={(checked) => table.toggleAllRowsSelected(checked)}
          />
        </Table.HeaderCell>
      )}
      {table.getFlatHeaders().map((header) => {
        const meta = header.column.columnDef.meta;
        const kind = dataTableKinds[meta?.kind ?? "text"];
        const direction = header.column.getIsSorted();

        return (
          <Table.HeaderCell
            align={meta?.align ?? kind.align ?? (kind.numeric ? "end" : "start")}
            key={header.id}
            onSort={
              header.column.getCanSort()
                ? () => header.column.toggleSorting(direction ? direction === "asc" : true)
                : undefined
            }
            priority={meta?.priority}
            sort={direction ? dataTableSortValues[direction] : undefined}
          >
            {labels[header.column.id]}
          </Table.HeaderCell>
        );
      })}
    </Table.Header>
  );
};
