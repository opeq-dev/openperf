import { Meter } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function MeterBasic() {
  return (
    <Preview>
      <Meter.Root value={0.48} />
    </Preview>
  );
}
