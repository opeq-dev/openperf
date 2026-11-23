import { Table } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { ROWS } from "./data";

export default function TableGroupedRows() {
  return (
    <Preview block={true}>
      <Table.Root columns="minmax(0,1fr) 64px">
        <Table.Group count="2 rows" title="Group 1">
          {ROWS.slice(0, 2).map((row) => (
            <Table.Row key={row.id}>
              <Table.Cell>{row.name}</Table.Cell>
              <Table.Cell numeric={true}>{row.value}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Group>
        <Table.Group count="1 row" title="Group 2">
          {ROWS.slice(2).map((row) => (
            <Table.Row key={row.id}>
              <Table.Cell>{row.name}</Table.Cell>
              <Table.Cell numeric={true}>{row.value}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Group>
      </Table.Root>
    </Preview>
  );
}
