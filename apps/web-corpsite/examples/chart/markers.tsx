import { Chart } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { DATA } from "./data";

export default function ChartMarkers() {
  return (
    <Preview block={true}>
      <Chart.Root aria-label="Markers" className="pt-4.5" data={DATA} keys={["a"]}>
        <Chart.Columns series={[{ className: "fill-chart-bar", key: "a" }]} />
        <Chart.Marker label="Label" time={Date.parse("2026-01-01T16:00Z")} />
      </Chart.Root>
    </Preview>
  );
}
