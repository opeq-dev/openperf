import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useMutation } from "@tanstack/react-query";

import { codeMappingCreate, type CodeMappingCreate, matchOperation } from "@/libs/api";

export const useCodeMappingCreate = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (body: CodeMappingCreate) => {
      const { data } = await codeMappingCreate({ body, throwOnError: true });
      return data;
    },
    onSuccess: (mapping) =>
      toastManager.add({
        title: t`Code mapping added`,
        description: mapping.repository.name,
      }),
    meta: {
      errorTitle: t`Could not add the code mapping`,
      invalidates: matchOperation("codeMappingFindAll"),
    },
  });
};
