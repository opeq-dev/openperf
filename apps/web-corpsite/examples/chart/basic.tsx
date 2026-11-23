import { Chart } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { DATA } from "./data";

const SERIES = [
  { key: "a", label: "Series A", fill: "fill-chart-neutral", swatch: "bg-chart-neutral" },
  { key: "b", label: "Series B", fill: "fill-chart-bar", swatch: "bg-chart-bar" },
  { key: "c", label: "Series C", fill: "fill-chart-warning", swatch: "bg-chart-warning" },
];

const formatTime = (time: number) => new Date(time).toISOString().slice(11, 16);

export default function ChartBasic() {
  return (
    <Preview block={true}>
      <Chart.Legend
        items={SERIES.map((item) => ({ className: item.swatch, key: item.key, label: item.label }))}
      />
      <Chart.Root
        aria-label="Stacked columns"
        data={DATA}
        formatTime={formatTime}
        keys={SERIES.map((item) => item.key)}
        stacked={true}
      >
        <Chart.Columns series={SERIES.map((item) => ({ className: item.fill, key: item.key }))} />
        <Chart.Tooltip
          formatTime={formatTime}
          series={SERIES.map((item) => ({
            className: item.swatch,
            key: item.key,
            label: item.label,
          }))}
        />
      </Chart.Root>
    </Preview>
  );
}
