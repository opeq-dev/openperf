import { Button, Menu } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function MenuRadioGroups() {
  return (
    <Preview overlay={true}>
      <Menu.Root>
        <Menu.Trigger render={<Button.Root />}>Open menu</Menu.Trigger>
        <Menu.Content>
          <Menu.RadioGroup defaultValue="option-1">
            <Menu.GroupLabel>Label</Menu.GroupLabel>
            {Array.from({ length: 3 }, (_, index) => (
              <Menu.RadioItem key={index} value={`option-${index + 1}`}>
                Option {index + 1}
              </Menu.RadioItem>
            ))}
          </Menu.RadioGroup>
        </Menu.Content>
      </Menu.Root>
    </Preview>
  );
}
