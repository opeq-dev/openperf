import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { alertRuleSubscribe, alertRuleUnsubscribe, matchOperation } from "@/libs/api";

interface AlertRuleSubscriptionInput {
  ruleId: string;
  subscribed: boolean;
}

export const useAlertRuleSubscription = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async ({ ruleId, subscribed }: AlertRuleSubscriptionInput) => {
      const request = subscribed ? alertRuleSubscribe : alertRuleUnsubscribe;
      const { data } = await request({ path: { id: ruleId }, throwOnError: true });
      return data;
    },
    meta: {
      errorTitle: t`Could not change the subscription`,
      invalidates: matchOperation("alertRuleFindAll", "alertRuleFindOne"),
    },
  });
};
