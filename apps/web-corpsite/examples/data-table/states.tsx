import { DataTable } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { COLUMNS } from "./columns";

export default function DataTableStates() {
  return (
    <Preview block={true}>
      <DataTable columns={COLUMNS} data={[]} loadingRows={3} pending={true} />
      <DataTable
        columns={COLUMNS}
        data={[]}
        empty={{ title: "Title", description: "Description" }}
      />
    </Preview>
  );
}
