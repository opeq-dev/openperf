import { Combobox } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function ComboboxBasic() {
  return (
    <Preview overlay={true}>
      <Combobox.Root
        defaultValue="Option 1"
        items={["Option 1", "Option 2", "Option 3", "Option 4"]}
      >
        <Combobox.Trigger>
          <Combobox.Value />
        </Combobox.Trigger>
        <Combobox.Content>
          <Combobox.Search placeholder="Search" />
          <Combobox.Empty>No results</Combobox.Empty>
          <Combobox.List>
            {(option: string) => (
              <Combobox.Item key={option} value={option}>
                {option}
              </Combobox.Item>
            )}
          </Combobox.List>
        </Combobox.Content>
      </Combobox.Root>
    </Preview>
  );
}
