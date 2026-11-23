import { Property } from "@openperf/deft";
import { IconPlus } from "@tabler/icons-react";

import { Preview } from "@/features/deft/components";

export default function PropertyBasic() {
  return (
    <Preview stack={true}>
      <Property.Section heading="Heading">
        <Property.Root icon={<IconPlus />}>Item 1</Property.Root>
        <Property.Root icon={<IconPlus />}>Item 2</Property.Root>
      </Property.Section>
    </Preview>
  );
}
