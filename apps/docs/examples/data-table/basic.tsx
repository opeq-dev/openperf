import { DataTable } from "@openperf/deft";

import { Preview } from "../../src/Preview";
import { COLUMNS } from "./columns";
import { ROWS } from "./rows";

export default function DataTableBasic() {
  return (
    <Preview block={true}>
      <DataTable columns={COLUMNS} data={ROWS} />
    </Preview>
  );
}
