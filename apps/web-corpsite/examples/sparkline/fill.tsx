import { Sparkline } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function SparklineFill() {
  return (
    <Preview stack={true}>
      <Sparkline.Root
        size="fill"
        tail={0.2}
        tone="muted"
        values={[40, 36, 48, 44, 32, 40, 52, 48, 60, 80, 100, 120]}
      />
    </Preview>
  );
}
