import { DataTable, type DataTableColumnDef } from "@openperf/deft";
import type { LinkOptions } from "@tanstack/react-router";
import type { ReactElement, ReactNode } from "react";

import { OverviewSection } from "./OverviewSection";

interface OverviewTableProps<TRow extends object> {
  before?: ReactNode;
  columns: DataTableColumnDef<TRow>[];
  emptyMessage: ReactNode;
  getRowId: (row: TRow) => string;
  link?: (row: TRow) => ReactElement;
  rows: TRow[] | undefined;
  title: string;
  viewAll?: LinkOptions;
}

export const OverviewTable = <TRow extends object>({
  before,
  columns,
  emptyMessage,
  getRowId,
  link,
  rows,
  title,
  viewAll,
}: OverviewTableProps<TRow>) => (
  <OverviewSection emptyMessage={emptyMessage} rows={rows?.length} title={title} viewAll={viewAll}>
    {before}
    {rows && (
      <DataTable
        aria-label={title}
        columns={columns}
        data={rows}
        getRowId={getRowId}
        link={(row) => (link ? { render: link(row) } : undefined)}
      />
    )}
  </OverviewSection>
);
