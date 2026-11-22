import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { matchOperation } from "@/libs/api";
import { authClient, unwrapAuthResult } from "@/libs/auth";

export const usePasskeyDelete = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (id: string) =>
      unwrapAuthResult(await authClient.passkey.deletePasskey({ id })),
    meta: {
      errorTitle: t`Could not delete passkey`,
      invalidates: matchOperation("authListPasskeys"),
      successToast: {
        title: t`Passkey deleted`,
        description: t`It can no longer be used to sign in.`,
      },
    },
  });
};
