import { Button, Dialog, DialogConfirm, type DialogConfirmPayload } from "@openperf/deft";

import { Preview } from "../../src/Preview";

const HANDLE = Dialog.createHandle<DialogConfirmPayload>();

export default function DialogConfirmExpected() {
  return (
    <Preview overlay={true}>
      <Dialog.Trigger
        handle={HANDLE}
        payload={{
          title: "Title",
          description: "Description",
          expected: "Value",
          onConfirm: () => HANDLE.close(),
        }}
        render={<Button.Root />}
      >
        Open dialog
      </Dialog.Trigger>
      <DialogConfirm handle={HANDLE} />
    </Preview>
  );
}
