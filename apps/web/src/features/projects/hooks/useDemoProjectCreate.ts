import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { matchOperation, projectCreateDemo } from "@/libs/api";

export const useDemoProjectCreate = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async () => {
      const { data } = await projectCreateDemo({ throwOnError: true });
      return data;
    },
    meta: {
      errorTitle: t`Could not create the demo projects`,
      refetches: matchOperation("projectFindAll"),
    },
  });
};
