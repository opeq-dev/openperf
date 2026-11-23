import { Table } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { ROWS } from "./data";

export default function TableBasic() {
  return (
    <Preview block={true}>
      <Table.Root columns="minmax(0,1fr) 64px">
        <Table.Body>
          {ROWS.map((row) => (
            <Table.Row key={row.id}>
              <Table.Cell>{row.name}</Table.Cell>
              <Table.Cell numeric={true}>{row.value}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </Preview>
  );
}
