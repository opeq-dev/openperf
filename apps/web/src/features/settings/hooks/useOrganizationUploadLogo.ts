import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { matchOperation, organizationUploadLogo } from "@/libs/api";

export const useOrganizationUploadLogo = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (file: File) => {
      const { data } = await organizationUploadLogo({
        body: { file },
        throwOnError: true,
      });

      return data;
    },
    meta: {
      errorTitle: t`Could not upload logo`,
      refetches: matchOperation("getOrganizationList"),
      successToast: {
        id: "organization-saved",
        title: t`Logo uploaded`,
        description: t`Changes apply to every member.`,
      },
    },
  });
};
