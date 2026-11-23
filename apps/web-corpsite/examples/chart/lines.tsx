import { Chart } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { DATA } from "./data";

export default function ChartLines() {
  return (
    <Preview block={true}>
      <Chart.Root aria-label="Lines" data={DATA} keys={["a", "b", "c"]}>
        <Chart.Line dataKey="a" tone="trend" />
        <Chart.Line dataKey="c" tone="muted" />
        <Chart.Line dataKey="b" tail={0.2} />
        <Chart.Tooltip
          formatTime={(time) => new Date(time).toISOString().slice(11, 16)}
          series={[
            { className: "bg-chart-line-muted", dot: true, key: "c", label: "Series C" },
            { className: "bg-chart-line", dot: true, key: "b", label: "Series B" },
            { className: "bg-chart-trend", dot: true, key: "a", label: "Series A" },
          ]}
        />
      </Chart.Root>
    </Preview>
  );
}
