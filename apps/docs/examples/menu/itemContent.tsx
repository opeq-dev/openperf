import { Button, Menu } from "@openperf/deft";
import { IconPlus } from "@tabler/icons-react";

import { Preview } from "../../src/Preview";

export default function MenuItemContent() {
  return (
    <Preview overlay={true}>
      <Menu.Root>
        <Menu.Trigger render={<Button.Root />}>Open menu</Menu.Trigger>
        <Menu.Content>
          <Menu.Item>
            <IconPlus />
            Item 1
          </Menu.Item>
          <Menu.Item description="Description">Item 2</Menu.Item>
          <Menu.Item trailing="12">Item 3</Menu.Item>
        </Menu.Content>
      </Menu.Root>
    </Preview>
  );
}
