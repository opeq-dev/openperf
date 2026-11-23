import { Chip } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function ChipBasic() {
  return (
    <Preview>
      <Chip.Root defaultPressed={true}>Option 1</Chip.Root>
      <Chip.Root>Option 2</Chip.Root>
      <Chip.Root>Option 3</Chip.Root>
    </Preview>
  );
}
