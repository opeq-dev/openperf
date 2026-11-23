import { Chart } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function ChartLoading() {
  return (
    <Preview block={true}>
      <Chart.Skeleton />
    </Preview>
  );
}
