import { Waterfall } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { TRACE } from "./trace";

export default function WaterfallMarkers() {
  return (
    <Preview block={true}>
      <Waterfall.Root aria-label="Spans" duration={TRACE.duration}>
        {TRACE.spans.map((span) => (
          <Waterfall.Row
            depth={span.depth}
            duration={span.duration}
            key={span.name}
            markers={
              span.name === "Span 3"
                ? [
                    { at: 60, id: "log", kind: "log" },
                    { at: 90, id: "error", kind: "error" },
                  ]
                : undefined
            }
            name={span.name}
            start={span.start}
            tone={span.tone}
          />
        ))}
      </Waterfall.Root>
    </Preview>
  );
}
