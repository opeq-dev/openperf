import { Trans, useLingui } from "@lingui/react/macro";
import { Badge, Button, Separator } from "@openperf/deft";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { readCookie } from "@/functions/isomorphic";
import { getAuthMethodsOptions } from "@/libs/api";
import { authClient, getAuthErrorMessage } from "@/libs/auth";

import { LAST_LOGIN_METHOD_COOKIE } from "../../constants";
import { usePasskeySignIn, useSignInNavigate, useSocialSignInError } from "../../hooks";
import { getSocialSignInErrorMessage } from "../../libs";

export const SignInMethods = () => {
  const { t, i18n } = useLingui();
  const methods = useQuery(getAuthMethodsOptions());
  const lastMethod = readCookie(LAST_LOGIN_METHOD_COOKIE);
  const passkey = usePasskeySignIn();
  const navigateSignIn = useSignInNavigate();
  const [socialPending, setSocialPending] = useState("");
  const redirectError = useSocialSignInError();
  const [socialError, setSocialError] = useState(() =>
    getSocialSignInErrorMessage(redirectError, i18n),
  );
  const lastUsed = (
    <Badge.Root className="absolute right-3">
      <Trans>Last used</Trans>
    </Badge.Root>
  );

  const signInSocial = async (provider: "github" | "google") => {
    setSocialPending(provider);
    setSocialError("");
    const result = await authClient.signIn.social({
      provider,
      callbackURL: window.location.href,
      errorCallbackURL: window.location.href,
    });

    if (result.error) {
      setSocialError(getAuthErrorMessage(result.error, i18n));
      setSocialPending("");
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Button.Root
          className="h-10 w-full"
          loading={passkey.pending}
          onClick={() => {
            setSocialError("");
            void passkey.signIn();
          }}
          variant="field"
        >
          <Trans>Continue with passkey</Trans>
          {lastMethod === "passkey" && lastUsed}
        </Button.Root>
        {[
          { id: "github" as const, label: t`Continue with GitHub` },
          { id: "google" as const, label: t`Continue with Google` },
        ]
          .filter((provider) => methods.data?.socialProviders.includes(provider.id))
          .map((provider) => (
            <Button.Root
              className="h-10 w-full"
              key={provider.id}
              loading={socialPending === provider.id}
              onClick={() => {
                passkey.reset();
                void signInSocial(provider.id);
              }}
              variant="field"
            >
              {provider.label}
              {lastMethod === provider.id && lastUsed}
            </Button.Root>
          ))}
      </div>
      {(passkey.error || socialError) && (
        <p className="text-body-md font-medium text-danger" role="alert">
          {passkey.error || socialError}
        </p>
      )}
      <Separator.Root>
        <Trans>or</Trans>
      </Separator.Root>
      <Button.Root
        className="h-10 w-full"
        onClick={() => void navigateSignIn("email")}
        variant="ghost"
      >
        <Trans>Continue with email</Trans>
        {lastMethod === "email-otp" && lastUsed}
      </Button.Root>
    </div>
  );
};
