import { useLingui } from "@lingui/react/macro";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { userRemoveAvatar } from "@/libs/api";
import { refreshSession } from "@/libs/auth";

export const useUserRemoveAvatar = () => {
  const { t } = useLingui();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { data } = await userRemoveAvatar({ throwOnError: true });

      return data;
    },
    onSuccess: () => refreshSession(queryClient).catch(() => undefined),
    meta: {
      errorTitle: t`Could not remove avatar`,
      successToast: {
        id: "profile-saved",
        title: t`Avatar removed`,
        description: t`Teammates see your changes.`,
      },
    },
  });
};
