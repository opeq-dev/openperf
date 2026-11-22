import { Plural, Trans, useLingui } from "@lingui/react/macro";
import { Button, Field, OtpInput } from "@openperf/deft";
import { type SubmitEvent, useState } from "react";

import { authClient, getAuthErrorMessage } from "@/libs/auth";

import { CODE_LENGTH, RESEND_CODE_DELAY_SECONDS } from "../../constants";
import { useCountdown, useSignInFinish, useSignInNavigate } from "../../hooks";

interface SignInCodeFormProps {
  email: string;
  initialCode: string;
}

export const SignInCodeForm = ({ email, initialCode }: SignInCodeFormProps) => {
  const { t, i18n } = useLingui();
  const finishSignIn = useSignInFinish();
  const navigateSignIn = useSignInNavigate();
  const countdown = useCountdown(RESEND_CODE_DELAY_SECONDS);
  const [typedCode, setTypedCode] = useState<string>();
  const code = typedCode ?? initialCode;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const verify = async (otp: string) => {
    setPending(true);
    setError("");
    const result = await authClient.signIn.emailOtp({ email, otp });

    if (result.error) {
      setError(getAuthErrorMessage(result.error, i18n));
      setPending(false);
      return;
    }

    await finishSignIn();
  };

  const resend = async () => {
    setError("");
    setTypedCode("");
    countdown.restart();
    const result = await authClient.emailOtp.sendVerificationOtp({ email, type: "sign-in" });

    if (result.error) {
      setError(getAuthErrorMessage(result.error, i18n));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <form
        className="flex flex-col gap-4"
        onSubmit={(event: SubmitEvent<HTMLFormElement>) => {
          event.preventDefault();
          void verify(code);
        }}
      >
        <Field.Root invalid={Boolean(error)}>
          <Field.Label className="sr-only">{t`Code`}</Field.Label>
          <OtpInput.Root
            autoComplete="one-time-code"
            disabled={pending}
            length={CODE_LENGTH}
            onValueChange={(value) => {
              setTypedCode(value);
              setError("");
            }}
            onValueComplete={(value) => void verify(value)}
            value={code}
          />
          {error && <Field.Error match={true}>{error}</Field.Error>}
        </Field.Root>
        <Button.Root
          className="w-full"
          disabled={code.length < CODE_LENGTH}
          loading={pending}
          type="submit"
          variant="primary"
        >
          <Trans>Continue</Trans>
        </Button.Root>
      </form>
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
          <Button.Root onClick={() => void resend()} size="inline" variant="ghost">
            <Trans>Resend code</Trans>
          </Button.Root>
        )}
        <Button.Root
          onClick={() => void navigateSignIn("email", email)}
          size="inline"
          variant="ghost"
        >
          <Trans>Use another email</Trans>
        </Button.Root>
      </div>
    </div>
  );
};
