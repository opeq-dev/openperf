import { Chart } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { DATA } from "./data";

export default function ChartGroupedColumns() {
  return (
    <Preview block={true}>
      <Chart.Root aria-label="Grouped columns" data={DATA} keys={["a", "b", "c"]}>
        <Chart.Columns
          series={[
            { className: "fill-chart-neutral", key: "a" },
            { className: "fill-chart-bar", key: "b" },
            { className: "fill-chart-warning", key: "c" },
          ]}
        />
      </Chart.Root>
    </Preview>
  );
}
