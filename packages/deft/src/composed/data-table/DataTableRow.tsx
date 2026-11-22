import { useLingui } from "@lingui/react/macro";
import { flexRender, type RowData } from "@tanstack/react-table";
import { isValidElement, type ReactNode } from "react";

import { Table } from "../../components";
import { dataTableKinds } from "./constants";
import type { DataTableOptions, DataTableRowModel } from "./types";

export interface DataTableRowProps<TData extends RowData> extends Pick<
  DataTableOptions<TData>,
  "link" | "onRowClick" | "renderDetail"
> {
  labels: Record<string, ReactNode>;
  row: DataTableRowModel<TData>;
  selectable: boolean;
}

export const DataTableRow = <TData extends RowData>({
  labels,
  link,
  onRowClick,
  renderDetail,
  row,
  selectable,
}: DataTableRowProps<TData>) => {
  const { t } = useLingui();
  const linkProps = link?.(row.original);
  const cells = (
    <>
      {selectable && (
        <Table.SelectCell
          aria-label={t`Select row`}
          checked={row.getIsSelected()}
          onCheckedChange={(checked, details) =>
            row.getToggleSelectedHandler()({ target: { checked }, nativeEvent: details.event })
          }
        />
      )}
      {row.getVisibleCells().map((cell) => {
        const meta = cell.column.columnDef.meta;
        const kind = dataTableKinds[meta?.kind ?? "text"];
        const area = meta?.area ?? kind.area;
        const content = flexRender(cell.column.columnDef.cell, cell.getContext());

        return (
          <Table.Cell
            align={meta?.align ?? kind.align}
            area={area}
            key={cell.id}
            label={area === "meta" && kind.numeric ? labels[cell.column.id] : undefined}
            numeric={kind.numeric}
            priority={meta?.priority}
            tone={meta?.tone ?? kind.tone}
            truncate={meta?.truncate}
            weight={meta?.weight ?? kind.weight}
          >
            {linkProps && meta?.kind === "title" ? (
              <Table.RowLink {...linkProps} className="flex items-center gap-2">
                {isValidElement(content) ? content : <span className="truncate">{content}</span>}
              </Table.RowLink>
            ) : (
              content
            )}
          </Table.Cell>
        );
      })}
    </>
  );

  return renderDetail ? (
    <Table.ExpandableRow
      onOpenChange={(open) => row.toggleExpanded(open)}
      open={row.getIsExpanded()}
      panel={renderDetail(row.original)}
      selected={row.getIsSelected()}
    >
      {cells}
    </Table.ExpandableRow>
  ) : (
    <Table.Row
      interactive={Boolean(linkProps) || undefined}
      onClick={onRowClick && (() => onRowClick(row.original))}
      selected={row.getIsSelected()}
    >
      {cells}
    </Table.Row>
  );
};
