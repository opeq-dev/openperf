import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { matchOperation } from "@/libs/api";
import { authClient, unwrapAuthResult } from "@/libs/auth";
import { useOrganization } from "@/providers/organization-provider";

export const useMemberRemove = () => {
  const { t } = useLingui();
  const { organization } = useOrganization();

  return useMutation({
    mutationFn: async (memberId: string) =>
      unwrapAuthResult(
        await authClient.organization.removeMember({
          memberIdOrEmail: memberId,
          organizationId: organization.id,
        }),
      ),
    meta: {
      errorTitle: t`Could not remove member`,
      invalidates: matchOperation("authListMembers"),
      successToast: {
        title: t`Member removed`,
        description: t`They no longer have access to this organization.`,
      },
    },
  });
};
