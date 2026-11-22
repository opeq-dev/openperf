import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useMutation } from "@tanstack/react-query";

import { alertRuleCreate, type AlertRuleCreate, matchOperation } from "@/libs/api";

export const useAlertRuleCreate = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (body: AlertRuleCreate) => {
      const { data } = await alertRuleCreate({ body, throwOnError: true });
      return data;
    },
    onSuccess: (rule) => toastManager.add({ title: t`Alert created`, description: rule.name }),
    meta: {
      errorTitle: t`Could not create alert`,
      invalidates: matchOperation("alertRuleFindAll", "integrationFindAll"),
    },
  });
};
