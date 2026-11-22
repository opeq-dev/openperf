import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import type { MemberRole } from "@openperf/shared";
import { useMutation } from "@tanstack/react-query";

import { matchOperation } from "@/libs/api";
import { authClient, unwrapAuthResult } from "@/libs/auth";
import { useOrganization } from "@/providers/organization-provider";

interface InviteMemberInput {
  email: string;
  resend?: boolean;
  role: MemberRole;
}

export const useMemberInvite = () => {
  const { t } = useLingui();
  const { organization } = useOrganization();

  return useMutation({
    mutationFn: async (body: InviteMemberInput) =>
      unwrapAuthResult(
        await authClient.organization.inviteMember({ ...body, organizationId: organization.id }),
      ),
    onSuccess: (invitation, input) =>
      toastManager.add({
        id: `invitation:${invitation.email}`,
        title: input.resend ? t`Invitation sent again` : t`Invitation created`,
        description: invitation.email,
      }),
    meta: {
      errorTitle: t`Could not invite member`,
      invalidates: matchOperation("authListInvitations"),
    },
  });
};
