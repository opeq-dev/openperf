import { Chart } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function ChartLoading() {
  return (
    <Preview block={true}>
      <Chart.Skeleton />
    </Preview>
  );
}
