import { Meter } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function MeterDistribution() {
  return (
    <Preview stack={true}>
      <Meter.Distribution fair={20} good={70} poor={10} />
    </Preview>
  );
}
