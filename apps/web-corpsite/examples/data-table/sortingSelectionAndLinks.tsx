import { DataTable, type DataTableSorting } from "@openperf/deft";
import { useState } from "react";

import { Preview } from "@/features/deft/components";

import { COLUMNS } from "./columns";
import { ROWS } from "./rows";

export default function DataTableSortingSelectionAndLinks() {
  const [sorting, setSorting] = useState<DataTableSorting["state"]>([{ id: "value", desc: true }]);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  return (
    <Preview block={true}>
      <DataTable
        columns={COLUMNS}
        data={sorting[0]?.desc ? ROWS.toReversed() : ROWS}
        link={(row) => ({ href: `#${row.id}` })}
        selection={{ selected, onChange: setSelected }}
        sorting={{ state: sorting, onChange: setSorting }}
      />
    </Preview>
  );
}
