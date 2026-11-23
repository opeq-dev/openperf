import { Waterfall } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { TRACE } from "./trace";

const CRITICAL_PATH = new Set(["Span 1", "Span 3", "Span 4"]);

export default function WaterfallCriticalPath() {
  return (
    <Preview block={true}>
      <Waterfall.Root aria-label="Spans" duration={TRACE.duration}>
        {TRACE.spans.map((span) => (
          <Waterfall.Row
            depth={span.depth}
            dimmed={!CRITICAL_PATH.has(span.name)}
            duration={span.duration}
            key={span.name}
            name={span.name}
            start={span.start}
            tone={CRITICAL_PATH.has(span.name) ? "path" : "child"}
          />
        ))}
      </Waterfall.Root>
    </Preview>
  );
}
