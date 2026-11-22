import { Stat } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function StatNotes() {
  return (
    <Preview>
      <Stat.Group>
        <Stat.Root>
          <Stat.Label>Label</Stat.Label>
          <Stat.Value>
            120
            <Stat.Note>Note</Stat.Note>
          </Stat.Value>
        </Stat.Root>
      </Stat.Group>
    </Preview>
  );
}
