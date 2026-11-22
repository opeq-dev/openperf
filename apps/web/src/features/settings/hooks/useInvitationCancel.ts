import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { matchOperation } from "@/libs/api";
import { authClient, unwrapAuthResult } from "@/libs/auth";

export const useInvitationCancel = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (invitationId: string) =>
      unwrapAuthResult(await authClient.organization.cancelInvitation({ invitationId })),
    meta: {
      errorTitle: t`Could not cancel invitation`,
      invalidates: matchOperation("authListInvitations"),
      successToast: {
        title: t`Invitation canceled`,
        description: t`The invitation link stops working.`,
      },
    },
  });
};
