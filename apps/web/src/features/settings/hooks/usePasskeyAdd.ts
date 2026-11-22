import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useMutation } from "@tanstack/react-query";
import { sift } from "radashi";

import { matchOperation } from "@/libs/api";
import { authClient, CANCELLED_PASSKEY_ERROR_CODES, unwrapAuthResult } from "@/libs/auth";

import { parseUserAgent } from "../libs";

export const usePasskeyAdd = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async () => {
      const agent = parseUserAgent(navigator.userAgent);
      const result = await authClient.passkey.addPasskey({
        name: sift([agent.browser, agent.system]).join(" · ") || undefined,
      });

      if (
        result.error &&
        "code" in result.error &&
        CANCELLED_PASSKEY_ERROR_CODES.has(result.error.code)
      ) {
        return null;
      }

      return unwrapAuthResult(result);
    },
    onSuccess: (passkey) => {
      if (passkey) {
        toastManager.add({
          title: t`Passkey added`,
          description: t`Use it the next time you sign in.`,
        });
      }
    },
    meta: {
      errorTitle: t`Could not add passkey`,
      invalidates: matchOperation("authListPasskeys"),
    },
  });
};
