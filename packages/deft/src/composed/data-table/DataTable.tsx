import {
  type ExpandedState,
  flexRender,
  functionalUpdate,
  type RowData,
  type RowSelectionState,
  useTable,
} from "@tanstack/react-table";
import { useState } from "react";

import { Empty, Table } from "../../components";
import { buildGridTemplate } from "./buildGridTemplate";
import { dataTableLeadWidth } from "./constants";
import { dataTableFeatures } from "./dataTableFeatures";
import { DataTableHeader } from "./DataTableHeader";
import { DataTableRow } from "./DataTableRow";
import type { DataTableProps } from "./types";

export const DataTable = <TData extends RowData>(props: DataTableProps<TData>) => {
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const rowSelection: RowSelectionState = Object.fromEntries(
    [...(props.selection?.selected ?? [])].map((id) => [id, true as const]),
  );

  const table = useTable({
    features: dataTableFeatures,
    columns: props.columns,
    data: props.data,
    getRowId: (row, index) =>
      props.getRowId?.(row) ??
      (typeof row === "object" && row !== null && "id" in row && typeof row.id === "string"
        ? row.id
        : String(index)),
    getRowCanExpand: () => Boolean(props.renderDetail),
    enableSorting: Boolean(props.sorting),
    manualSorting: true,
    state: {
      columnVisibility: props.columnVisibility ?? {},
      expanded,
      rowSelection,
      sorting: props.sorting?.state ?? [],
    },
    onExpandedChange: (updater) => setExpanded((current) => functionalUpdate(updater, current)),
    onSortingChange: (updater) =>
      props.sorting?.onChange(functionalUpdate(updater, props.sorting.state)),
    onRowSelectionChange: (updater) =>
      props.selection?.onChange(new Set(Object.keys(functionalUpdate(updater, rowSelection)))),
  });

  const leads = [
    ...(props.renderDetail ? [dataTableLeadWidth] : []),
    ...(props.selection ? [dataTableLeadWidth] : []),
  ];
  const template = buildGridTemplate(
    table.getVisibleLeafColumns().map((column) => column.columnDef.meta),
  );
  const labels = Object.fromEntries(
    table
      .getFlatHeaders()
      .map((header) => [
        header.column.id,
        header.column.columnDef.header
          ? flexRender(header.column.columnDef.header, header.getContext())
          : undefined,
      ]),
  );
  const rows = table.getRowModel().rows;

  return (
    <Table.Root
      aria-label={props["aria-label"]}
      columns={[...leads, template.full].join(" ")}
      compactColumns={[...leads, template.compact].join(" ")}
      density={props.density}
    >
      {!props.hideHeader && (
        <DataTableHeader
          expandable={Boolean(props.renderDetail)}
          labels={labels}
          selectable={Boolean(props.selection)}
          table={table}
        />
      )}
      {props.pending && <Table.Loading rows={props.loadingRows} />}
      {!props.pending && rows.length === 0 && props.empty && (
        <Table.Empty>
          <Empty.Title>{props.empty.title}</Empty.Title>
          {props.empty.description && (
            <Empty.Description>{props.empty.description}</Empty.Description>
          )}
          {props.empty.actions && <Empty.Actions>{props.empty.actions}</Empty.Actions>}
        </Table.Empty>
      )}
      {!props.pending && (
        <Table.Body>
          {rows.map((row) => (
            <DataTableRow
              key={row.id}
              labels={labels}
              link={props.link}
              onRowClick={props.onRowClick}
              renderDetail={props.renderDetail}
              row={row}
              selectable={Boolean(props.selection)}
            />
          ))}
        </Table.Body>
      )}
    </Table.Root>
  );
};
