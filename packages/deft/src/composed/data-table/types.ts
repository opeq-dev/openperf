import type {
  ColumnDef,
  ColumnVisibilityState,
  Row,
  RowData,
  SortingState,
  Table,
} from "@tanstack/react-table";
import type { ReactNode } from "react";

import type { TableCellProps, TableRootProps, TableRowLinkProps } from "../../components";
import type { dataTableFeatures } from "./dataTableFeatures";

export type DataTableColumnDef<TData extends RowData> = ColumnDef<DataTableFeatures, TData>;

export type DataTableColumnKind = "actions" | "date" | "number" | "text" | "title";

export interface DataTableColumnMeta extends Pick<
  TableCellProps,
  "align" | "area" | "priority" | "tone" | "truncate" | "weight"
> {
  compactWidth?: number | string;
  kind?: DataTableColumnKind;
  width?: number | string;
}

export interface DataTableEmpty {
  actions?: ReactNode;
  description?: ReactNode;
  title: ReactNode;
}

export type DataTableInstance<TData extends RowData> = Table<DataTableFeatures, TData>;

export interface DataTableOptions<TData extends RowData> extends Pick<
  TableRootProps,
  "aria-label" | "density"
> {
  columns: DataTableColumnDef<TData>[];
  columnVisibility?: ColumnVisibilityState;
  data: readonly TData[];
  empty?: DataTableEmpty;
  hideHeader?: boolean;
  link?: (row: TData) => TableRowLinkProps | undefined;
  loadingRows?: number;
  onRowClick?: (row: TData) => void;
  pending?: boolean;
  renderDetail?: (row: TData) => ReactNode;
  selection?: DataTableSelection;
  sorting?: DataTableSorting;
}

export type DataTableProps<TData extends RowData> = DataTableOptions<TData> &
  DataTableRowIdProps<TData>;

export type DataTableRowModel<TData extends RowData> = Row<DataTableFeatures, TData>;

export interface DataTableSelection {
  onChange: (next: Set<string>) => void;
  selected: ReadonlySet<string>;
}

export interface DataTableSorting {
  onChange: (next: SortingState) => void;
  state: SortingState;
}

type DataTableFeatures = typeof dataTableFeatures;

type DataTableRowIdProps<TData> = [TData] extends [{ id: string }]
  ? { getRowId?: (row: TData) => string }
  : { getRowId: (row: TData) => string };
