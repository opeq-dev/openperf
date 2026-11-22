import { Trans } from "@lingui/react/macro";
import { Button, Dialog } from "@openperf/deft";
import type { ComponentProps, ReactNode } from "react";

interface DialogFormProps extends Omit<ComponentProps<"form">, "title"> {
  description?: ReactNode;
  pending?: boolean;
  submitDisabled?: boolean;
  submitLabel: ReactNode;
  title: ReactNode;
}

export const DialogForm = ({
  title,
  description,
  submitLabel,
  pending = false,
  submitDisabled,
  children,
  ...props
}: DialogFormProps) => (
  <form className="contents" {...props}>
    <Dialog.Header>
      <Dialog.Title>{title}</Dialog.Title>
      {description && <Dialog.Description>{description}</Dialog.Description>}
    </Dialog.Header>
    <Dialog.Body>{children}</Dialog.Body>
    <Dialog.Footer>
      <Dialog.Close render={<Button.Root disabled={pending} variant="ghost" />}>
        <Trans>Cancel</Trans>
      </Dialog.Close>
      <Button.Root disabled={submitDisabled} loading={pending} type="submit" variant="primary">
        {submitLabel}
      </Button.Root>
    </Dialog.Footer>
  </form>
);
