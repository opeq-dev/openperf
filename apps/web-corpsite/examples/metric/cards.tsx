import { Dot, Meter, Metric } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

const CARDS = [
  { label: "Metric 1", tone: "neutral", dot: "info", status: "Normal", value: 120, previous: 120 },
  {
    label: "Metric 2",
    tone: "warning",
    dot: "warning",
    status: "Degraded",
    value: 120,
    previous: 96,
  },
  { label: "Metric 3", tone: "danger", dot: "error", status: "Critical", value: 120, previous: 48 },
] as const;

const COMPARE_TONES = { neutral: "story", warning: "warning", danger: "danger" } as const;

export default function MetricCards() {
  return (
    <Preview block={true}>
      <div className="flex flex-col gap-3">
        {CARDS.map((card) => (
          <Metric.Card
            aside={
              <Meter.Compare
                current={{ label: "Current", text: `${card.value} ms`, value: card.value }}
                previous={{ label: "Previous", text: `${card.previous} ms`, value: card.previous }}
                tone={COMPARE_TONES[card.tone]}
              />
            }
            delta={card.value === card.previous ? "≈ no change" : "▲ 12%"}
            key={card.label}
            label={card.label}
            status={<Dot.Root tone={card.dot}>{card.status}</Dot.Root>}
            tone={card.tone}
            unit="ms"
            value={card.value}
          />
        ))}
      </div>
    </Preview>
  );
}
