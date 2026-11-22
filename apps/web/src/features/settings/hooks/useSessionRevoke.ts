import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { matchOperation } from "@/libs/api";
import { authClient, unwrapAuthResult } from "@/libs/auth";

export const useSessionRevoke = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (token: string) =>
      unwrapAuthResult(await authClient.revokeSession({ token })),
    meta: {
      errorTitle: t`Could not revoke session`,
      invalidates: matchOperation("authListSessions"),
      successToast: {
        title: t`Session revoked`,
        description: t`That device has to sign in again.`,
      },
    },
  });
};
