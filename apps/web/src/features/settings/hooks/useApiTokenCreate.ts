import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { apiTokenCreate, type ApiTokenCreate, matchOperation } from "@/libs/api";

export const useApiTokenCreate = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (body: ApiTokenCreate) => {
      const { data } = await apiTokenCreate({ body, throwOnError: true });
      return data;
    },
    meta: {
      errorTitle: t`Could not create API token`,
      invalidates: matchOperation("apiTokenFindAll"),
    },
  });
};
