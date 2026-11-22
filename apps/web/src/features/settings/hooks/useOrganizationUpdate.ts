import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

import { matchOperation } from "@/libs/api";
import { authClient, unwrapAuthResult } from "@/libs/auth";
import { useOrganization } from "@/providers/organization-provider";

export const useOrganizationUpdate = () => {
  const { t } = useLingui();
  const queryClient = useQueryClient();
  const { organization } = useOrganization();
  const router = useRouter();

  return useMutation({
    mutationFn: async (data: { name?: string; slug?: string }) =>
      unwrapAuthResult(
        await authClient.organization.update({ organizationId: organization.id, data }),
      ),
    onSuccess: async (updated) => {
      if (updated.slug !== organization.slug) {
        await router.navigate({
          to: ".",
          params: { organizationSlug: updated.slug },
          search: true,
          replace: true,
        });
      }

      await queryClient.refetchQueries(matchOperation("getOrganizationList"));

      toastManager.add({
        id: "organization-saved",
        title: t`Organization saved`,
        description: t`Changes apply to every member.`,
      });
    },
  });
};
