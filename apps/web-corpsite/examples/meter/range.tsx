import { Meter } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function MeterRange() {
  return (
    <Preview>
      <Meter.Range domain={[10, 1000]} p50={20} p95={120} p99={480} />
      <Meter.Range domain={[10, 1000]} failing={true} p50={120} p95={480} p99={1000} />
    </Preview>
  );
}
