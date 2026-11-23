import { Waterfall } from "@openperf/deft";
import { useState } from "react";

import { Preview } from "@/features/deft/components";

import { TRACE } from "./trace";

const PARENTS = new Set(["Span 1", "Span 3"]);

export default function WaterfallExpandableRows() {
  const [collapsed, setCollapsed] = useState<string[]>([]);

  return (
    <Preview block={true}>
      <Waterfall.Root aria-label="Spans" duration={TRACE.duration}>
        {TRACE.spans
          .filter((span, index) =>
            TRACE.spans
              .slice(0, index)
              .every(
                (ancestor, ancestorIndex) =>
                  !collapsed.includes(ancestor.name) ||
                  TRACE.spans
                    .slice(ancestorIndex + 1, index + 1)
                    .some((between) => between.depth <= ancestor.depth),
              ),
          )
          .map((span) => (
            <Waterfall.Row
              depth={span.depth}
              duration={span.duration}
              expanded={PARENTS.has(span.name) ? !collapsed.includes(span.name) : undefined}
              key={span.name}
              name={span.name}
              onToggle={() => {
                setCollapsed(
                  collapsed.includes(span.name)
                    ? collapsed.filter((name) => name !== span.name)
                    : [...collapsed, span.name],
                );
              }}
              start={span.start}
              tone={span.tone}
            />
          ))}
      </Waterfall.Root>
    </Preview>
  );
}
