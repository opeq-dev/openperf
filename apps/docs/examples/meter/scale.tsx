import { Meter } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function MeterScale() {
  return (
    <Preview stack={true}>
      <Meter.Scale good={48} poor={120} value={72} />
    </Preview>
  );
}
