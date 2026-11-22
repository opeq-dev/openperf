import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { authClient, sessionQueryKey, unwrapAuthResult } from "@/libs/auth";

export const useAlertEmailUpdate = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (alertEmailEnabled: boolean) =>
      unwrapAuthResult(await authClient.updateUser({ alertEmailEnabled })),
    meta: {
      errorTitle: t`Could not save the email setting`,
      refetches: { queryKey: sessionQueryKey },
    },
  });
};
