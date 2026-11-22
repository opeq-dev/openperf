import { Button, Combobox } from "@openperf/deft";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";

import { Preview } from "../../src/Preview";

interface Option {
  count: number;
  label: string;
}

const OPTIONS: Option[] = [
  { label: "Option 1", count: 120 },
  { label: "Option 2", count: 48 },
  { label: "Option 3", count: 12 },
];

export default function ComboboxMultipleSelect() {
  const [value, setValue] = useState<Option[]>([]);

  return (
    <Preview overlay={true}>
      <Combobox.Root
        items={OPTIONS}
        itemToStringLabel={(option: Option) => option.label}
        multiple={true}
        onValueChange={setValue}
        value={value}
      >
        <Combobox.Trigger>
          {value.length > 0 ? value.map((option) => option.label).join(", ") : "Select options"}
        </Combobox.Trigger>
        <Combobox.Content>
          <Combobox.Search placeholder="Search" />
          <Combobox.Empty>No results</Combobox.Empty>
          <Combobox.List>
            {(option: Option) => (
              <Combobox.Item
                icon={IconPlus}
                indicator="checkbox"
                key={option.label}
                trailing={option.count}
                value={option}
              >
                {option.label}
              </Combobox.Item>
            )}
          </Combobox.List>
          <Combobox.Footer>
            <Button.Root
              onClick={() => {
                setValue([]);
              }}
              size="sm"
              variant="ghost"
            >
              Clear
            </Button.Root>
          </Combobox.Footer>
        </Combobox.Content>
      </Combobox.Root>
    </Preview>
  );
}
