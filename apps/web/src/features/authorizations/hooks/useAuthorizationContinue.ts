import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { setActiveOrganization } from "@/libs/api";
import { authClient, unwrapAuthResult } from "@/libs/auth";

export const useAuthorizationContinue = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (organizationId: string) => {
      await setActiveOrganization({ body: { organizationId }, throwOnError: true });

      return unwrapAuthResult(await authClient.oauth2.continue({ postLogin: true }));
    },
    meta: { errorTitle: t`Could not continue the authorization` },
  });
};
