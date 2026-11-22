import type { TableCellProps } from "../../components";
import type { DataTableColumnKind } from "./types";

export const dataTableLeadWidth = "16px";

export const dataTableKinds: Record<
  DataTableColumnKind,
  Pick<TableCellProps, "align" | "area" | "numeric" | "tone" | "weight">
> = {
  actions: { align: "end", area: "aside" },
  date: { area: "aside", numeric: true, tone: "icon" },
  number: { area: "meta", numeric: true, tone: "secondary" },
  text: { area: "meta" },
  title: { area: "title", weight: "medium" },
};

export const dataTableSortValues = { asc: "ascending", desc: "descending" } as const;
