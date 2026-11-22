import { useLingui } from "@lingui/react/macro";
import { type ReactNode, useState } from "react";

import { Button } from "../../components/button";
import { Dialog } from "../../components/dialog";
import { Field } from "../../components/field";
import { Input } from "../../components/input";
import type { DialogConfirmPayload } from "./types";

interface DialogConfirmFormProps {
  details: ReactNode;
  payload: DialogConfirmPayload | undefined;
  pending: boolean;
}

export const DialogConfirmForm = ({ payload, pending, details }: DialogConfirmFormProps) => {
  const { t } = useLingui();
  const [typed, setTyped] = useState("");
  const matches = payload?.expected === undefined || typed.trim() === payload.expected;

  return (
    <form
      className="contents"
      onSubmit={(event) => {
        event.preventDefault();

        if (matches && !pending) {
          payload?.onConfirm();
        }
      }}
    >
      <Dialog.Header>
        <Dialog.Title>{payload?.title}</Dialog.Title>
        {payload?.description && <Dialog.Description>{payload.description}</Dialog.Description>}
      </Dialog.Header>
      {(Boolean(details) || payload?.expected !== undefined) && (
        <Dialog.Body>
          {details}
          {payload?.expected !== undefined && (
            <Field.Root>
              <Field.Label>{t`Type ${payload.expected} to confirm`}</Field.Label>
              <Input.Root
                autoComplete="off"
                onChange={(event) => setTyped(event.target.value)}
                value={typed}
              />
            </Field.Root>
          )}
        </Dialog.Body>
      )}
      <Dialog.Footer>
        <Dialog.Close render={<Button.Root disabled={pending} variant="ghost" />}>
          {payload?.cancelLabel ?? t`Cancel`}
        </Dialog.Close>
        <Button.Root
          disabled={!matches}
          loading={pending}
          type="submit"
          variant={payload?.confirmVariant ?? "primary"}
        >
          {payload?.confirmLabel ?? t`Confirm`}
        </Button.Root>
      </Dialog.Footer>
    </form>
  );
};
