import { Table } from "@openperf/deft";
import { useState } from "react";

import { Preview } from "@/features/deft/components";

import { ROWS } from "./data";

export default function TableLinksAndSelection() {
  const [selected, setSelected] = useState(["row-1"]);

  return (
    <Preview block={true}>
      <Table.Root columns="16px minmax(0,1fr) 64px">
        <Table.Body>
          {ROWS.map((row) => (
            <Table.Row interactive={true} key={row.id} selected={selected.includes(row.id)}>
              <Table.SelectCell
                aria-label="Select row"
                checked={selected.includes(row.id)}
                onCheckedChange={(checked) => {
                  setSelected(
                    checked ? [...selected, row.id] : selected.filter((id) => id !== row.id),
                  );
                }}
              />
              <Table.Cell>
                <Table.RowLink href={`#${row.id}`}>{row.name}</Table.RowLink>
              </Table.Cell>
              <Table.Cell numeric={true}>{row.value}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </Preview>
  );
}
