import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { matchOperation } from "@/libs/api";
import { authClient, unwrapAuthResult } from "@/libs/auth";

export const useInvitationReject = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (invitationId: string) =>
      unwrapAuthResult(await authClient.organization.rejectInvitation({ invitationId })),
    meta: {
      errorTitle: t`Could not decline the invitation`,
      invalidates: matchOperation("authListUserInvitations", "authGetInvitation"),
      successToast: {
        title: t`Invitation declined`,
        description: t`An owner or admin can invite you again.`,
      },
    },
  });
};
