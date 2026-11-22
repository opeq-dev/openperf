import { Trans, useLingui } from "@lingui/react/macro";
import { Skeleton, Standalone } from "@openperf/deft";
import { useHydrated, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { useSignInEmail } from "../../hooks";
import { AuthPanel } from "../auth-panel";
import { SignInCodeForm } from "./SignInCodeForm";

export const SignInCodeStep = () => {
  const { t } = useLingui();
  const hydrated = useHydrated();
  const email = useSignInEmail();
  const navigate = useNavigate();
  const code = useLocation({
    select: (location) => new URLSearchParams(location.hash).get("code") ?? "",
  });
  const emailHref = useLocation({
    select: (location) => `${location.pathname.replace(/\/code$/u, "/email")}${location.searchStr}`,
  });

  useEffect(() => {
    if (!email) {
      void navigate({ href: emailHref, replace: true });
    }
  }, [email, emailHref, navigate]);

  if (hydrated && !email) {
    return null;
  }

  return (
    <>
      <Standalone.Heading
        align="center"
        description={
          hydrated ? (
            <Trans>
              Enter the 6-digit code we sent to{" "}
              <span className="inline-block max-w-full break-all text-default">{email}.</span>
            </Trans>
          ) : (
            <Skeleton.Root className="my-0.5 h-3.5 w-full" />
          )
        }
        title={t`Check your email`}
      />
      <AuthPanel>
        <SignInCodeForm email={email} initialCode={hydrated ? code : ""} />
      </AuthPanel>
    </>
  );
};
