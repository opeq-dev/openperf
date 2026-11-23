import { Empty, Table } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function TableEmpty() {
  return (
    <Preview block={true}>
      <Table.Root columns="minmax(0,1fr) 64px">
        <Table.Header>
          <Table.HeaderCell>Name</Table.HeaderCell>
          <Table.HeaderCell align="end">Value</Table.HeaderCell>
        </Table.Header>
        <Table.Empty>
          <Empty.Title>Title</Empty.Title>
          <Empty.Description>Description</Empty.Description>
        </Table.Empty>
      </Table.Root>
    </Preview>
  );
}
