import { Waterfall } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { TRACE } from "./trace";

export default function WaterfallSummary() {
  return (
    <Preview block={true}>
      <Waterfall.Summary
        segments={TRACE.spans
          .filter((span) => span.depth === 1)
          .map((span) => ({ id: span.name, duration: span.duration }))}
      />
      <Waterfall.Root aria-label="Spans" duration={TRACE.duration}>
        {TRACE.spans.map((span) => (
          <Waterfall.Row
            depth={span.depth}
            duration={span.duration}
            key={span.name}
            name={span.name}
            start={span.start}
            tone={span.tone}
          />
        ))}
      </Waterfall.Root>
    </Preview>
  );
}
