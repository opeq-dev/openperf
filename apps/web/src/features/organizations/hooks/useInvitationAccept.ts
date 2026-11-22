import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { setActiveOrganization } from "@/libs/api";
import { authClient, unwrapAuthResult } from "@/libs/auth";

export const useInvitationAccept = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async ({ invitationId, userName }: { invitationId: string; userName?: string }) => {
      if (userName) {
        unwrapAuthResult(await authClient.updateUser({ name: userName }));
      }

      const accepted = unwrapAuthResult(
        await authClient.organization.acceptInvitation({ invitationId }),
      );

      await setActiveOrganization({
        body: { organizationId: accepted.invitation.organizationId },
        throwOnError: true,
      });

      return accepted;
    },
    onSuccess: () => window.location.replace("/"),
    meta: { errorTitle: t`Could not accept the invitation` },
  });
};
