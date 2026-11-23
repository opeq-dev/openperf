import { Button } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function ButtonVariants() {
  return (
    <Preview>
      <Button.Root>Default</Button.Root>
      <Button.Root variant="field">Field</Button.Root>
      <Button.Root variant="primary">Primary</Button.Root>
      <Button.Root variant="ghost">Ghost</Button.Root>
      <Button.Root variant="danger">Danger</Button.Root>
    </Preview>
  );
}
