import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { codeMappingRemove, matchOperation } from "@/libs/api";

export const useCodeMappingRemove = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await codeMappingRemove({ path: { id }, throwOnError: true });
      return data;
    },
    meta: {
      errorTitle: t`Could not remove the code mapping`,
      invalidates: matchOperation("codeMappingFindAll"),
      successToast: {
        title: t`Code mapping removed`,
        description: t`Stack frames under it no longer link to source.`,
      },
    },
  });
};
