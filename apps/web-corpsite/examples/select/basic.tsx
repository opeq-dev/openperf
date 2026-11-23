import { Select } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

import { OPTIONS } from "./data";

export default function SelectBasic() {
  return (
    <Preview>
      <Select.Root defaultValue="option-1" items={OPTIONS}>
        <Select.Trigger />
        <Select.Content>
          {OPTIONS.map((option) => (
            <Select.Item key={option.value} value={option.value}>
              {option.label}
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Root>
    </Preview>
  );
}
