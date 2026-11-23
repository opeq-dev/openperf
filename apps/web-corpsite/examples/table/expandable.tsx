import { Table } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { ROWS } from "./data";

export default function TableExpandable() {
  return (
    <Preview block={true}>
      <Table.Root columns="16px minmax(0,1fr) 64px">
        <Table.Body>
          {ROWS.map((row, index) => (
            <Table.ExpandableRow defaultOpen={index === 0} key={row.id} panel="Details">
              <Table.Cell>{row.name}</Table.Cell>
              <Table.Cell numeric={true}>{row.value}</Table.Cell>
            </Table.ExpandableRow>
          ))}
        </Table.Body>
      </Table.Root>
    </Preview>
  );
}
