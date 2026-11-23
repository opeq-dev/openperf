import { Chart, Dot, Metric, Sparkline } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

const VALUES = [40, 36, 48, 44, 32, 40, 52, 48, 60, 80, 100, 120];

const DATA = VALUES.map((value, index) => ({ time: index, value }));

export default function MetricChartCards() {
  return (
    <Preview block={true}>
      <div className="grid grid-cols-2 gap-3">
        <Metric.Card
          backdrop={<Sparkline.Root area={true} size="cover" tone="story" values={VALUES} />}
          delta="▲ 12%"
          label="Metric 1"
          status={<Dot.Root tone="info">Normal</Dot.Root>}
          unit="ms"
          value={120}
        />
        <Metric.Card
          backdrop={<Sparkline.Root area={true} size="cover" tone="warning" values={VALUES} />}
          delta="▲ 48%"
          label="Metric 2"
          status={<Dot.Root tone="warning">Degraded</Dot.Root>}
          tone="warning"
          unit="ms"
          value={120}
        />
      </div>
      <Metric.Card
        actions={
          <Chart.Legend
            items={[{ className: "bg-chart-bar", key: "value", label: "Series", value: 700 }]}
          />
        }
        label="Metric 3"
        size="lg"
        value={700}
      >
        <Chart.Root className="mt-4" data={DATA} keys={["value"]}>
          <Chart.Columns series={[{ className: "fill-chart-bar", key: "value" }]} />
        </Chart.Root>
      </Metric.Card>
    </Preview>
  );
}
