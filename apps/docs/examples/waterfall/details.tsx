import { Waterfall } from "@openperf/deft";
import { Fragment, useState } from "react";

import { Preview } from "../../src/Preview";
import { TRACE } from "./trace";

export default function WaterfallDetails() {
  const [selected, setSelected] = useState<null | string>("Span 3");

  return (
    <Preview block={true}>
      <Waterfall.Root aria-label="Spans" duration={TRACE.duration}>
        {TRACE.spans.map((span) => (
          <Fragment key={span.name}>
            <Waterfall.Row
              depth={span.depth}
              duration={span.duration}
              name={span.name}
              onSelect={() => {
                setSelected(selected === span.name ? null : span.name);
              }}
              selected={selected === span.name}
              start={span.start}
              tone={span.tone}
            />
            {selected === span.name && (
              <Waterfall.Details depth={span.depth}>Details</Waterfall.Details>
            )}
          </Fragment>
        ))}
      </Waterfall.Root>
    </Preview>
  );
}
