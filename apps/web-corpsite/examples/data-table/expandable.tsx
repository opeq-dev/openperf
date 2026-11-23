import { DataTable } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { COLUMNS } from "./columns";
import { ROWS } from "./rows";

export default function DataTableExpandable() {
  return (
    <Preview block={true}>
      <DataTable columns={COLUMNS} data={ROWS} renderDetail={(row) => `Details of ${row.name}`} />
    </Preview>
  );
}
