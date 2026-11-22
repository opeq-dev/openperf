import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useMutation } from "@tanstack/react-query";

import { codeMappingUpdate, type CodeMappingUpdate, matchOperation } from "@/libs/api";

interface UpdateCodeMappingVariables {
  body: CodeMappingUpdate;
  id: string;
}

export const useCodeMappingUpdate = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async ({ id, body }: UpdateCodeMappingVariables) => {
      const { data } = await codeMappingUpdate({ path: { id }, body, throwOnError: true });
      return data;
    },
    onSuccess: (mapping) =>
      toastManager.add({
        id: `code-mapping-saved:${mapping.id}`,
        title: t`Code mapping saved`,
        description: mapping.repository.name,
      }),
    meta: {
      errorTitle: t`Could not save the code mapping`,
      invalidates: matchOperation("codeMappingFindAll"),
    },
  });
};
