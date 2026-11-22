import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { matchOperation, organizationRemoveLogo } from "@/libs/api";

export const useOrganizationRemoveLogo = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async () => {
      const { data } = await organizationRemoveLogo({
        throwOnError: true,
      });

      return data;
    },
    meta: {
      errorTitle: t`Could not remove logo`,
      refetches: matchOperation("getOrganizationList"),
      successToast: {
        id: "organization-saved",
        title: t`Logo removed`,
        description: t`Changes apply to every member.`,
      },
    },
  });
};
