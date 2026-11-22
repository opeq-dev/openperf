import { Trans } from "@lingui/react/macro";
import { DataTable, type DataTableColumnDef, type DataTableSorting } from "@openperf/deft";
import type { ReactElement, ReactNode } from "react";

interface PerformanceTableProps<TRow extends object> {
  columns: DataTableColumnDef<TRow>[];
  emptyTitle: ReactNode;
  getRowId: (row: TRow) => string;
  link: (row: TRow) => ReactElement;
  pending: boolean;
  rows: TRow[];
  sorting: DataTableSorting;
}

export const PerformanceTable = <TRow extends object>({
  columns,
  emptyTitle,
  getRowId,
  link,
  pending,
  rows,
  sorting,
}: PerformanceTableProps<TRow>) => (
  <DataTable
    columns={columns}
    data={rows}
    empty={{
      title: emptyTitle,
      description: <Trans>Widen the time range or clear some search conditions.</Trans>,
    }}
    getRowId={getRowId}
    link={(row) => ({ render: link(row) })}
    loadingRows={12}
    pending={pending}
    sorting={sorting}
  />
);
