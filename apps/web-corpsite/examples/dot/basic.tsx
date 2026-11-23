import { Dot } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function DotBasic() {
  return (
    <Preview>
      <Dot.Root tone="fatal">Fatal</Dot.Root>
      <Dot.Root tone="error">Error</Dot.Root>
      <Dot.Root tone="warning">Warning</Dot.Root>
      <Dot.Root tone="info">Info</Dot.Root>
      <Dot.Root tone="success">Success</Dot.Root>
      <Dot.Root tone="debug">Debug</Dot.Root>
      <Dot.Root tone="accent">Accent</Dot.Root>
      <Dot.Root aria-label="Status" />
    </Preview>
  );
}
