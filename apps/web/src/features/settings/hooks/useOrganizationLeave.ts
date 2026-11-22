import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { useExitOrganization } from "@/features/organizations/hooks";
import { authClient, unwrapAuthResult } from "@/libs/auth";

export const useOrganizationLeave = () => {
  const { t } = useLingui();
  const exit = useExitOrganization();

  return useMutation({
    mutationFn: async (organizationId: string) =>
      unwrapAuthResult(await authClient.organization.leave({ organizationId })),
    onSuccess: (_result, organizationId) => exit(organizationId),
    meta: { errorTitle: t`Could not leave organization` },
  });
};
