import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { alertRuleRemove, matchOperation } from "@/libs/api";

export const useAlertRuleDelete = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (ruleId: string) => {
      const { data } = await alertRuleRemove({ path: { id: ruleId }, throwOnError: true });
      return data;
    },
    meta: {
      errorTitle: t`Could not delete alert`,
      invalidates: matchOperation("alertRuleFindAll", "integrationFindAll"),
      successToast: {
        title: t`Alert deleted`,
        description: t`It no longer sends notifications.`,
      },
    },
  });
};
