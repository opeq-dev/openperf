import { Chart } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { DATA } from "./data";

export default function ChartRanges() {
  return (
    <Preview block={true}>
      <Chart.Root aria-label="Ranges" data={DATA} keys={["a"]}>
        <Chart.Columns series={[{ className: "fill-chart-bar", key: "a" }]} />
        <Chart.Range
          className="bg-chart-ramp-1"
          from={Date.parse("2026-01-01T00:00Z")}
          label="Range 1"
          to={Date.parse("2026-01-01T08:00Z")}
        />
        <Chart.Range
          className="bg-chart-ramp-3"
          from={Date.parse("2026-01-01T08:00Z")}
          label="Range 2"
          to={Date.parse("2026-01-01T16:00Z")}
        />
        <Chart.Range
          className="bg-chart-ramp-5"
          from={Date.parse("2026-01-01T16:00Z")}
          label="Range 3"
        />
      </Chart.Root>
    </Preview>
  );
}
