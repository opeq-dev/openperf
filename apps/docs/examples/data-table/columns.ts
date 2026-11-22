import type { DataTableColumnDef } from "@openperf/deft";

import type { ROWS } from "./rows";

export const COLUMNS: DataTableColumnDef<(typeof ROWS)[number]>[] = [
  { id: "name", header: "Name", cell: ({ row }) => row.original.name, meta: { kind: "title" } },
  {
    id: "value",
    accessorFn: (row) => row.value,
    header: "Value",
    cell: ({ row }) => row.original.value,
    meta: { kind: "number", width: 96 },
  },
];
