import { Waterfall } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { TRACE } from "./trace";

export default function WaterfallFlatDensity() {
  return (
    <Preview block={true}>
      <Waterfall.Root aria-label="Spans" density="flat" duration={TRACE.duration}>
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
