import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { matchOperation } from "@/libs/api";
import { authClient, unwrapAuthResult } from "@/libs/auth";

export const useSessionRevokeOthers = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async () => unwrapAuthResult(await authClient.revokeOtherSessions()),
    meta: {
      errorTitle: t`Could not sign out other sessions`,
      invalidates: matchOperation("authListSessions"),
      successToast: {
        title: t`Signed out of other sessions`,
        description: t`Only this device stays signed in.`,
      },
    },
  });
};
