import { Select } from "@openperf/deft";

import { Preview } from "../../src/Preview";
import { OPTIONS } from "./data";

export default function SelectInline() {
  return (
    <Preview overlay={true}>
      <p>
        Text with{" "}
        <Select.Root defaultValue="option-1" items={OPTIONS}>
          <Select.Trigger size="inline" variant="ghost" />
          <Select.Content>
            {OPTIONS.map((option) => (
              <Select.Item key={option.value} value={option.value}>
                {option.label}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>{" "}
        in a sentence.
      </p>
    </Preview>
  );
}
