import { Button, Drawer } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function DrawerBasic() {
  return (
    <Preview overlay={true}>
      <Drawer.Root swipeDirection="right">
        <Drawer.Trigger render={<Button.Root />}>Open drawer</Drawer.Trigger>
        <Drawer.Content>
          <Drawer.Header>
            <Drawer.Title>Title</Drawer.Title>
            <Drawer.Description>Description</Drawer.Description>
          </Drawer.Header>
        </Drawer.Content>
      </Drawer.Root>
    </Preview>
  );
}
