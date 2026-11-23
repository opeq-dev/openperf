import { Chart } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { DATA } from "./data";

export default function ChartThresholds() {
  return (
    <Preview block={true}>
      <Chart.Root aria-label="Thresholds" data={DATA} keys={["b"]} yDomain={[0, 120]}>
        <Chart.Threshold label="Warning" value={48} />
        <Chart.Threshold label="Danger" tone="danger" value={96} />
        <Chart.Line dataKey="b" />
      </Chart.Root>
    </Preview>
  );
}
