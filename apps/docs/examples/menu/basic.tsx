import { Button, Menu } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function MenuBasic() {
  return (
    <Preview overlay={true}>
      <Menu.Root>
        <Menu.Trigger render={<Button.Root />}>Open menu</Menu.Trigger>
        <Menu.Content>
          {Array.from({ length: 3 }, (_, index) => (
            <Menu.Item key={index}>Item {index + 1}</Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Root>
    </Preview>
  );
}
