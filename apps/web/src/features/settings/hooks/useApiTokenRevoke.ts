import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { apiTokenRemove, matchOperation } from "@/libs/api";

export const useApiTokenRevoke = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiTokenRemove({ path: { id }, throwOnError: true });
      return data;
    },
    meta: {
      errorTitle: t`Could not revoke API token`,
      invalidates: matchOperation("apiTokenFindAll"),
      successToast: {
        title: t`API token revoked`,
        description: t`Requests that use it are rejected from now on.`,
      },
    },
  });
};
