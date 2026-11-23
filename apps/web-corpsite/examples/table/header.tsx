import { Table } from "@openperf/deft";
import { useState } from "react";

import { Preview } from "@/features/deft/components";

import { ROWS } from "./data";

export default function TableHeader() {
  const [sort, setSort] = useState<"ascending" | "descending">("descending");

  return (
    <Preview block={true}>
      <Table.Root columns="minmax(0,1fr) 64px">
        <Table.Header>
          <Table.HeaderCell>Name</Table.HeaderCell>
          <Table.HeaderCell
            align="end"
            onSort={() => {
              setSort(sort === "descending" ? "ascending" : "descending");
            }}
            sort={sort}
          >
            Value
          </Table.HeaderCell>
        </Table.Header>
        <Table.Body>
          {ROWS.toSorted((a, b) =>
            sort === "descending" ? b.value - a.value : a.value - b.value,
          ).map((row) => (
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
