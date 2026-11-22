import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { authClient, unwrapAuthResult } from "@/libs/auth";

export const useAuthorizationConsent = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (accept: boolean) =>
      unwrapAuthResult(await authClient.oauth2.consent({ accept })),
    meta: { errorTitle: t`Could not answer the authorization request` },
  });
};
