import { Select } from "@openperf/deft";
import { useState } from "react";

import { Preview } from "../../src/Preview";

const OPTIONS = [
  { value: "accent", label: "Accent", color: "var(--accent-emphasis)" },
  { value: "warning", label: "Warning", color: "var(--chart-warning)" },
  { value: "danger", label: "Danger", color: "var(--chart-danger)" },
];

export default function SelectMedia() {
  const [value, setValue] = useState<null | string>("accent");

  return (
    <Preview overlay={true}>
      <Select.Root items={OPTIONS} onValueChange={setValue} value={value}>
        <Select.Trigger
          media={
            <span
              className="size-3.5 rounded-xs"
              style={{ background: OPTIONS.find((option) => option.value === value)?.color }}
            />
          }
        />
        <Select.Content>
          {OPTIONS.map((option) => (
            <Select.Item
              key={option.value}
              media={<span className="size-3.5 rounded-xs" style={{ background: option.color }} />}
              value={option.value}
            >
              {option.label}
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Root>
    </Preview>
  );
}
