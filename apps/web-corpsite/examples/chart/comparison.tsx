import { Chart, chartSwatchClassNames } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { DATA } from "./data";

const CHANGE_AT = DATA[15]?.time ?? 0;

const COMPARED = DATA.map((datum) => ({
  time: datum.time,
  current: datum.b + (datum.time >= CHANGE_AT ? 24 : 0),
  previous: datum.b,
}));

export default function ChartComparison() {
  return (
    <Preview block={true}>
      <Chart.Root aria-label="Comparison" data={COMPARED} keys={["current", "previous"]}>
        <Chart.Area dataKey="current" tone="warning" />
        <Chart.Line dataKey="previous" tone="previous" />
        <Chart.Line dataKey="current" tone="warning" />
        <Chart.Marker label="15:00" time={CHANGE_AT} tone="warning" />
        <Chart.Tooltip
          formatTime={(time) => new Date(time).toISOString().slice(11, 16)}
          series={[
            { className: chartSwatchClassNames.warning, key: "current", label: "Today" },
            { className: chartSwatchClassNames.previous, key: "previous", label: "Yesterday" },
          ]}
        />
      </Chart.Root>
    </Preview>
  );
}
