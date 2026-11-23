import { Waterfall } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { TRACE } from "./trace";

export default function WaterfallBasic() {
  return (
    <Preview block={true}>
      <Waterfall.Root aria-label="Spans" duration={TRACE.duration}>
        <Waterfall.Ruler />
        {TRACE.spans.map((span) => (
          <Waterfall.Row
            depth={span.depth}
            duration={span.duration}
            key={span.name}
            label={`${span.duration} ms`}
            name={span.name}
            start={span.start}
            tone={span.tone}
          />
        ))}
      </Waterfall.Root>
    </Preview>
  );
}
