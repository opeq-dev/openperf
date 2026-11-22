import { Plural, Trans, useLingui } from "@lingui/react/macro";
import { Button, Dialog, Field, Input, OtpInput } from "@openperf/deft";
import { useMutation } from "@tanstack/react-query";
import { type ReactNode, type SubmitEvent, useState } from "react";

import { DialogForm } from "@/components/dialog-form";
import { CODE_LENGTH, RESEND_CODE_DELAY_SECONDS } from "@/features/auth/constants";
import { useCountdown } from "@/features/auth/hooks";
import { authClient, getAuthErrorMessage, unwrapAuthResult } from "@/libs/auth";

import { useEmailChange } from "../../hooks";

interface EmailCodeFormProps {
  description: ReactNode;
  error: Error | null;
  onBack: () => void;
  onEdit: () => void;
  onResend: () => void;
  onVerify: (code: string) => void;
  pending: boolean;
  submitLabel: ReactNode;
  title: ReactNode;
}

const EmailCodeForm = ({
  description,
  error,
  onBack,
  onEdit,
  onResend,
  onVerify,
  pending,
  submitLabel,
  title,
}: EmailCodeFormProps) => {
  const { i18n, t } = useLingui();
  const countdown = useCountdown(RESEND_CODE_DELAY_SECONDS);
  const [code, setCode] = useState("");

  return (
    <DialogForm
      description={description}
      onSubmit={(event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        onVerify(code);
      }}
      pending={pending}
      submitDisabled={code.length < CODE_LENGTH}
      submitLabel={submitLabel}
      title={title}
    >
      <Field.Root invalid={Boolean(error)}>
        <Field.Label className="sr-only">{t`Code`}</Field.Label>
        <OtpInput.Root
          autoComplete="one-time-code"
          disabled={pending}
          length={CODE_LENGTH}
          onValueChange={(value) => {
            setCode(value);
            onEdit();
          }}
          onValueComplete={onVerify}
          value={code}
        />
        {error && <Field.Error match={true}>{getAuthErrorMessage(error, i18n)}</Field.Error>}
      </Field.Root>
      <div className="flex items-center justify-between gap-3 text-body-md">
        {countdown.remaining > 0 ? (
          <span className="text-muted tabular-nums">
            <Plural
              one="Resend code in # second"
              other="Resend code in # seconds"
              value={countdown.remaining}
            />
          </span>
        ) : (
          <Button.Root
            onClick={() => {
              setCode("");
              onEdit();
              countdown.restart();
              onResend();
            }}
            size="inline"
            variant="ghost"
          >
            <Trans>Resend code</Trans>
          </Button.Root>
        )}
        <Button.Root onClick={onBack} size="inline" variant="ghost">
          <Trans>Use another email</Trans>
        </Button.Root>
      </div>
    </DialogForm>
  );
};

interface NewEmailFormProps {
  email: string;
  error: Error | null;
  onChange: (value: string) => void;
  onSubmit: () => void;
  pending: boolean;
  value: string;
}

const NewEmailForm = ({ email, error, onChange, onSubmit, pending, value }: NewEmailFormProps) => {
  const { i18n, t } = useLingui();

  return (
    <DialogForm
      description={
        <Trans>We'll send a code to your current address, then one to the new address.</Trans>
      }
      onSubmit={(event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit();
      }}
      pending={pending}
      submitDisabled={value.trim().toLowerCase() === email.toLowerCase()}
      submitLabel={<Trans>Send code</Trans>}
      title={<Trans>Change email</Trans>}
    >
      <Field.Root invalid={Boolean(error)}>
        <Field.Label htmlFor="change-email">
          <Trans>New email</Trans>
        </Field.Label>
        <Input.Root
          autoComplete="email"
          id="change-email"
          onChange={(event) => onChange(event.target.value)}
          placeholder={t`you@example.com`}
          required={true}
          type="email"
          value={value}
        />
        {error && <Field.Error match={true}>{getAuthErrorMessage(error, i18n)}</Field.Error>}
      </Field.Root>
    </DialogForm>
  );
};

interface ChangeEmailFormProps {
  email: string;
  onDone: () => void;
}

type ChangeEmailStep = "approve" | "confirm" | "enter";

const ChangeEmailForm = ({ email, onDone }: ChangeEmailFormProps) => {
  const [newEmail, setNewEmail] = useState("");
  const [step, setStep] = useState<ChangeEmailStep>("enter");
  const approval = useMutation({
    mutationFn: async () => {
      return unwrapAuthResult(
        await authClient.emailOtp.sendVerificationOtp({ email, type: "email-verification" }),
      );
    },
  });
  const request = useMutation({
    mutationFn: async (otp: string) => {
      return unwrapAuthResult(await authClient.emailOtp.requestEmailChange({ newEmail, otp }));
    },
  });
  const change = useEmailChange();

  const resetErrors = () => {
    approval.reset();
    request.reset();
    change.reset();
  };

  const startOver = () => {
    resetErrors();
    setStep("enter");
  };

  const sendApproval = () => approval.mutate(undefined, { onSuccess: () => setStep("approve") });

  if (step === "approve") {
    return (
      <EmailCodeForm
        description={
          <Trans>
            Enter the code we sent to {email} to confirm it's you. Then we'll send a code to{" "}
            {newEmail}.
          </Trans>
        }
        error={request.error ?? approval.error}
        key="approve"
        onBack={startOver}
        onEdit={resetErrors}
        onResend={() => approval.mutate()}
        onVerify={(otp) => request.mutate(otp, { onSuccess: () => setStep("confirm") })}
        pending={request.isPending}
        submitLabel={<Trans>Continue</Trans>}
        title={<Trans>Confirm it's you</Trans>}
      />
    );
  }

  if (step === "confirm") {
    return (
      <EmailCodeForm
        description={
          <Trans>
            Enter the code we sent to {newEmail}. We don't send codes to an email that already has
            an account.
          </Trans>
        }
        error={change.error ?? approval.error}
        key="confirm"
        onBack={startOver}
        onEdit={resetErrors}
        onResend={sendApproval}
        onVerify={(otp) => change.mutate({ newEmail, otp }, { onSuccess: onDone })}
        pending={change.isPending || change.isSuccess}
        submitLabel={<Trans>Change email</Trans>}
        title={<Trans>Confirm new email</Trans>}
      />
    );
  }

  return (
    <NewEmailForm
      email={email}
      error={approval.error}
      onChange={(value) => {
        setNewEmail(value);
        approval.reset();
      }}
      onSubmit={() => {
        setNewEmail(newEmail.trim());
        sendApproval();
      }}
      pending={approval.isPending}
      value={newEmail}
    />
  );
};

interface ChangeEmailDialogProps {
  email: string;
}

export const ChangeEmailDialog = ({ email }: ChangeEmailDialogProps) => {
  const [handle] = useState(() => Dialog.createHandle());

  return (
    <>
      <Dialog.Trigger handle={handle} render={<Button.Root size="sm" variant="field" />}>
        <Trans>Change</Trans>
      </Dialog.Trigger>
      <Dialog.Root handle={handle}>
        <Dialog.Content showClose={false} size="sm">
          <ChangeEmailForm email={email} onDone={() => handle.close()} />
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
};
