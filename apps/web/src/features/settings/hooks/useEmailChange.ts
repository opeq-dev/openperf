import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { authClient, sessionQueryKey, unwrapAuthResult } from "@/libs/auth";

interface EmailChangeInput {
  newEmail: string;
  otp: string;
}

export const useEmailChange = () => {
  const { t } = useLingui();
  return useMutation({
    mutationFn: async (body: EmailChangeInput) =>
      unwrapAuthResult(await authClient.emailOtp.changeEmail(body)),
    meta: {
      refetches: { queryKey: sessionQueryKey },
      successToast: {
        id: "email-changed",
        title: t`Email changed`,
        description: t`Sign-in codes and alerts now go to the new address.`,
      },
    },
  });
};
