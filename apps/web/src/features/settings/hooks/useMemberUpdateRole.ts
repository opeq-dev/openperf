import { useLingui } from "@lingui/react/macro";
import type { MemberRole } from "@openperf/shared";
import { useMutation } from "@tanstack/react-query";

import { matchOperation } from "@/libs/api";
import { authClient, unwrapAuthResult } from "@/libs/auth";
import { useOrganization } from "@/providers/organization-provider";

interface UpdateMemberRoleInput {
  memberId: string;
  role: MemberRole;
}

export const useMemberUpdateRole = () => {
  const { t } = useLingui();
  const { organization } = useOrganization();

  return useMutation({
    mutationFn: async (body: UpdateMemberRoleInput) =>
      unwrapAuthResult(
        await authClient.organization.updateMemberRole({
          ...body,
          organizationId: organization.id,
        }),
      ),
    meta: {
      errorTitle: t`Could not change role`,
      invalidates: matchOperation("authListMembers", "authGetActiveMember"),
    },
  });
};
