import { Property, Select } from "@openperf/deft";
import { IconPlus } from "@tabler/icons-react";

import { Preview } from "@/features/deft/components";

const OPTIONS = [
  { value: "option-1", label: "Option 1" },
  { value: "option-2", label: "Option 2" },
];

export default function PropertyFactTypes() {
  return (
    <Preview stack={true}>
      <Property.Section heading="Heading">
        <Select.Root defaultValue="option-1" items={OPTIONS}>
          <Select.Trigger
            aria-label="Option"
            className="max-w-full self-start"
            media={<IconPlus />}
            variant="ghost"
          />
          <Select.Content>
            {OPTIONS.map((option) => (
              <Select.Item key={option.value} value={option.value}>
                {option.label}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>
        <Property.Link icon={<IconPlus />} render={<a href="#link" />}>
          Link
        </Property.Link>
        <Property.Root icon={<IconPlus />} meta="+12%">
          Value
        </Property.Root>
      </Property.Section>
    </Preview>
  );
}
