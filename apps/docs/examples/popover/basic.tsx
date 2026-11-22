import { Button, Popover } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function PopoverBasic() {
  return (
    <Preview overlay={true}>
      <Popover.Root>
        <Popover.Trigger render={<Button.Root />}>Open popover</Popover.Trigger>
        <Popover.Content>
          <Popover.Title>Title</Popover.Title>
          <Popover.Description>Description</Popover.Description>
        </Popover.Content>
      </Popover.Root>
    </Preview>
  );
}
