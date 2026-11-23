import { Dot, Metric, Sparkline } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

const TABS = [
  { name: "metric-1", label: "Metric 1", value: 72, values: [64, 70, 68, 74, 72, 76, 72] },
  { name: "metric-2", label: "Metric 2", value: 12, values: [10, 14, 12, 16, 12, 11, 12] },
  { name: "metric-3", label: "Metric 3", value: 64, values: [48, 52, 60, 58, 62, 66, 64] },
];

export default function MetricTabs() {
  return (
    <Preview block={true}>
      <Metric.Root defaultValue="metric-1">
        <Metric.List aria-label="Metrics" className="md:grid-cols-3">
          {TABS.map((tab) => (
            <Metric.Tab
              backdrop={<Sparkline.Root area={true} size="cover" values={tab.values} />}
              key={tab.name}
              label={tab.label}
              name={tab.name}
              status={<Dot.Root tone="info">Normal</Dot.Root>}
              value={tab.value}
            />
          ))}
        </Metric.List>
        {TABS.map((tab) => (
          <Metric.Panel key={tab.name} value={tab.name}>
            <Metric.Card label={tab.label} size="lg">
              Full chart of {tab.label}
            </Metric.Card>
          </Metric.Panel>
        ))}
      </Metric.Root>
    </Preview>
  );
}
