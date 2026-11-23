import { Table } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function TableLoading() {
  return (
    <Preview block={true}>
      <Table.Root columns="minmax(0,1fr) 64px">
        <Table.Header>
          <Table.HeaderCell>Name</Table.HeaderCell>
          <Table.HeaderCell align="end">Value</Table.HeaderCell>
        </Table.Header>
        <Table.Loading rows={3} />
      </Table.Root>
    </Preview>
  );
}
