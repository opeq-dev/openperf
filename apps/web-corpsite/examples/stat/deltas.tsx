import { Stat } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

const TONES = ["neutral", "success", "warning", "danger"] as const;

export default function StatDeltas() {
  return (
    <Preview>
      <Stat.Group>
        {TONES.map((tone) => (
          <Stat.Root key={tone}>
            <Stat.Label className="capitalize">{tone}</Stat.Label>
            <Stat.Value>
              120
              <Stat.Delta tone={tone}>+12</Stat.Delta>
            </Stat.Value>
          </Stat.Root>
        ))}
      </Stat.Group>
    </Preview>
  );
}
