import { Meter } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function MeterBasic() {
  return (
    <Preview>
      <Meter.Root value={0.48} />
    </Preview>
  );
}
