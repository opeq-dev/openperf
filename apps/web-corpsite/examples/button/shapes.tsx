import { Button } from "@openperf/deft";
import { IconPlus } from "@tabler/icons-react";

import { Preview } from "@/features/deft/components";

export default function ButtonShapes() {
  return (
    <Preview>
      <Button.Root>Rect</Button.Root>
      <Button.Root shape="pill">Pill</Button.Root>
      <Button.Root aria-label="Add" shape="square">
        <IconPlus />
      </Button.Root>
    </Preview>
  );
}
