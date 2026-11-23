import { Badge } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function BadgeBasic() {
  return (
    <Preview>
      <Badge.Root>Neutral</Badge.Root>
      <Badge.Root tone="accent">Accent</Badge.Root>
      <Badge.Root tone="warning">Warning</Badge.Root>
      <Badge.Root tone="danger">Danger</Badge.Root>
    </Preview>
  );
}
