import { Button, Dialog } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function DialogBasic() {
  return (
    <Preview>
      <Dialog.Root>
        <Dialog.Trigger render={<Button.Root />}>Open dialog</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Title</Dialog.Title>
            <Dialog.Description>Description</Dialog.Description>
          </Dialog.Header>
          <Dialog.Footer>
            <Dialog.Close render={<Button.Root variant="ghost" />}>Cancel</Dialog.Close>
            <Button.Root variant="primary">Confirm</Button.Root>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </Preview>
  );
}
