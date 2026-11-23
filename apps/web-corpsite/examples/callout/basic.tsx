import { Callout } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function CalloutBasic() {
  return (
    <Preview block={true}>
      <Callout.Root>
        <Callout.Title>Neutral</Callout.Title>
        Description
      </Callout.Root>
      <Callout.Root tone="warning">
        <Callout.Title>Warning</Callout.Title>
        Description
      </Callout.Root>
      <Callout.Root tone="danger">
        <Callout.Title>Danger</Callout.Title>
        Description
      </Callout.Root>
    </Preview>
  );
}
