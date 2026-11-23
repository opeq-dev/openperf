import { Tag } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function TagBasic() {
  return (
    <Preview>
      <Tag.Root>Value</Tag.Root>
      <Tag.Root label="Label">Value</Tag.Root>
    </Preview>
  );
}
