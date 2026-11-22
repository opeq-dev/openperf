import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Field, Input } from "@openperf/deft";
import { IconArrowLeft } from "@tabler/icons-react";
import { type SubmitEvent, useEffect, useEffectEvent, useState } from "react";

import { authClient, getAuthErrorMessage } from "@/libs/auth";

import { usePasskeySignIn, useSignInEmail, useSignInNavigate } from "../../hooks";

export const SignInEmailForm = () => {
  const { i18n } = useLingui();
  const passkey = usePasskeySignIn();
  const navigateSignIn = useSignInNavigate();
  const defaultEmail = useSignInEmail();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const startAutoFill = useEffectEvent(() => void passkey.signIn(true));

  useEffect(() => {
    startAutoFill();
  }, []);

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("email");
    const email = typeof value === "string" ? value.trim() : "";
    setPending(true);
    setError("");
    const result = await authClient.emailOtp.sendVerificationOtp({ email, type: "sign-in" });

    if (result.error) {
      setError(getAuthErrorMessage(result.error, i18n));
      setPending(false);
      return;
    }

    await navigateSignIn("code", email);
  };

  return (
    <div className="flex flex-col gap-4">
      <Button.Root
        className="self-start"
        onClick={() => void navigateSignIn("methods")}
        size="sm"
        variant="ghost"
      >
        <IconArrowLeft />
        <Trans>Other ways to sign in</Trans>
      </Button.Root>
      <form className="flex flex-col gap-4" onSubmit={(event) => void submit(event)}>
        <Field.Root invalid={Boolean(error)}>
          <Field.Label htmlFor="sign-in-email">
            <Trans>Email</Trans>
          </Field.Label>
          <Input.Root
            autoComplete="username webauthn"
            defaultValue={defaultEmail}
            id="sign-in-email"
            name="email"
            placeholder="you@company.com"
            required={true}
            type="email"
          />
          {error && <Field.Error match={true}>{error}</Field.Error>}
        </Field.Root>
        <Button.Root className="w-full" loading={pending} type="submit" variant="primary">
          <Trans>Send code</Trans>
        </Button.Root>
      </form>
    </div>
  );
};
