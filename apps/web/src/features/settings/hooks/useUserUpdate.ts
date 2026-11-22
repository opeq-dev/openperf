import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { authClient, sessionQueryKey, unwrapAuthResult } from "@/libs/auth";

export const useUserUpdate = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (body: { name: string }) =>
      unwrapAuthResult(await authClient.updateUser(body)),
    meta: {
      refetches: { queryKey: sessionQueryKey },
      successToast: {
        id: "profile-saved",
        title: t`Profile saved`,
        description: t`Teammates see your changes.`,
      },
    },
  });
};
