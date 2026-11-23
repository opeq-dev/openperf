import { Stat } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function StatBasic() {
  return (
    <Preview>
      <Stat.Group>
        <Stat.Root>
          <Stat.Label>Label 1</Stat.Label>
          <Stat.Value>120</Stat.Value>
        </Stat.Root>
        <Stat.Root>
          <Stat.Label>Label 2</Stat.Label>
          <Stat.Value>48</Stat.Value>
        </Stat.Root>
      </Stat.Group>
    </Preview>
  );
}
