import { Button, Popover } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function PopoverBasic() {
  return (
    <Preview>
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
