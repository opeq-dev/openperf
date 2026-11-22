import { Meter } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function MeterCompare() {
  return (
    <Preview stack={true}>
      <Meter.Compare
        current={{ label: "Current", text: "120", value: 120 }}
        previous={{ label: "Previous", text: "48", value: 48 }}
      />
    </Preview>
  );
}
