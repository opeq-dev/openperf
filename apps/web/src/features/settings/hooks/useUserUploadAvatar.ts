import { useLingui } from "@lingui/react/macro";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { userUploadAvatar } from "@/libs/api";
import { refreshSession } from "@/libs/auth";

export const useUserUploadAvatar = () => {
  const { t } = useLingui();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File) => {
      const { data } = await userUploadAvatar({ body: { file }, throwOnError: true });

      return data;
    },
    onSuccess: () => refreshSession(queryClient).catch(() => undefined),
    meta: {
      errorTitle: t`Could not upload avatar`,
      successToast: {
        id: "profile-saved",
        title: t`Avatar uploaded`,
        description: t`Teammates see your changes.`,
      },
    },
  });
};
