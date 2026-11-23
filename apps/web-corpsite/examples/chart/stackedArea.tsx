import { Chart } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { DATA } from "./data";

const SERIES = [
  { key: "a", label: "Series A", className: "series-1" },
  { key: "b", label: "Series B", className: "series-2" },
  { key: "c", label: "Series C", className: "series-3" },
] as const;

export default function ChartStackedArea() {
  return (
    <Preview block={true}>
      <Chart.Root aria-label="Stacked areas" data={DATA} keys={["a", "b", "c"]} stacked={true}>
        <Chart.StackedArea
          series={SERIES.map((item) => ({
            key: item.key,
            className: `fill-chart-${item.className}`,
          }))}
        />
        <Chart.Tooltip
          formatTime={(time) => new Date(time).toISOString().slice(11, 16)}
          series={SERIES.map((item) => ({
            key: item.key,
            label: item.label,
            className: `bg-chart-${item.className}`,
          }))}
        />
      </Chart.Root>
    </Preview>
  );
}
