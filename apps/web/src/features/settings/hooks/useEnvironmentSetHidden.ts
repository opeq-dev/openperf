import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { environmentSetHidden, matchOperation } from "@/libs/api";

export const useEnvironmentSetHidden = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (values: string[]) => {
      const { data } = await environmentSetHidden({ body: { values }, throwOnError: true });
      return data;
    },
    meta: {
      errorTitle: t`Could not update hidden environments`,
      invalidates: matchOperation("environmentList"),
    },
  });
};
