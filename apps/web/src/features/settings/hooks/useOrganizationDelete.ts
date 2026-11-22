import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { useExitOrganization } from "@/features/organizations/hooks";
import { authClient, unwrapAuthResult } from "@/libs/auth";

export const useOrganizationDelete = () => {
  const { t } = useLingui();
  const exit = useExitOrganization();

  return useMutation({
    mutationFn: async (organizationId: string) =>
      unwrapAuthResult(await authClient.organization.delete({ organizationId })),
    onSuccess: (_result, organizationId) => exit(organizationId),
    meta: { errorTitle: t`Could not delete organization` },
  });
};
