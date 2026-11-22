import type { ReactNode } from "react";

import { Dialog, type DialogHandle } from "../../components/dialog";
import { DialogConfirmForm } from "./DialogConfirmForm";
import type { DialogConfirmPayload } from "./types";

interface DialogConfirmProps<Payload extends DialogConfirmPayload> {
  children?: (payload: Payload | undefined) => ReactNode;
  handle: DialogHandle<Payload>;
  pending?: boolean;
}

export const DialogConfirm = <Payload extends DialogConfirmPayload>({
  handle,
  pending = false,
  children,
}: DialogConfirmProps<Payload>) => (
  <Dialog.Root
    disablePointerDismissal={pending}
    handle={handle}
    onOpenChange={(open, details) => {
      if (!open && pending && details.reason !== "imperative-action") {
        details.cancel();
      }
    }}
  >
    {({ payload }) => (
      <Dialog.Content showClose={false} size="sm">
        <DialogConfirmForm details={children?.(payload)} payload={payload} pending={pending} />
      </Dialog.Content>
    )}
  </Dialog.Root>
);
