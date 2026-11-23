import { Button } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function ButtonSizes() {
  return (
    <Preview>
      <Button.Root>Medium</Button.Root>
      <Button.Root size="sm">Small</Button.Root>
      <Button.Root size="xs">Extra small</Button.Root>
      <p>
        Text with an <Button.Root size="inline">inline</Button.Root> button.
      </p>
    </Preview>
  );
}
