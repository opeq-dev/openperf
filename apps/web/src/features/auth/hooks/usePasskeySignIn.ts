import { useLingui } from "@lingui/react/macro";
import { useState } from "react";

import { authClient, CANCELLED_PASSKEY_ERROR_CODES, getAuthErrorMessage } from "@/libs/auth";

import { useSignInFinish } from "./useSignInFinish";

export const usePasskeySignIn = () => {
  const { i18n } = useLingui();
  const finishSignIn = useSignInFinish();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const signIn = async (autoFill = false) => {
    setPending(!autoFill);
    setError("");

    try {
      const result = await authClient.signIn.passkey({ autoFill });

      if (result.error) {
        const code = "code" in result.error ? result.error.code : "";
        setError(
          autoFill || CANCELLED_PASSKEY_ERROR_CODES.has(code)
            ? ""
            : getAuthErrorMessage(result.error, i18n),
        );
        return;
      }

      await finishSignIn();
    } catch (thrown) {
      setError(autoFill ? "" : getAuthErrorMessage(thrown, i18n));
    } finally {
      setPending(false);
    }
  };

  return { error, pending, reset: () => setError(""), signIn };
};
