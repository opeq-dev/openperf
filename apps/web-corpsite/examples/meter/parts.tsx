import { Meter } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function MeterParts() {
  return (
    <Preview stack={true}>
      <Meter.Parts
        parts={Array.from({ length: 4 }, (_, index) => ({
          id: `part-${index + 1}`,
          label: `Part ${index + 1}`,
          value: 48 / 2 ** index,
        }))}
      />
    </Preview>
  );
}
