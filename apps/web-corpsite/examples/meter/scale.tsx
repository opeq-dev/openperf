import { Meter } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function MeterScale() {
  return (
    <Preview stack={true}>
      <Meter.Scale good={48} poor={120} value={72} />
    </Preview>
  );
}
