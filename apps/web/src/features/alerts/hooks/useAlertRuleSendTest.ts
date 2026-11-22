import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useMutation } from "@tanstack/react-query";

import { alertRuleSendTest } from "@/libs/api";

export const useAlertRuleSendTest = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (ruleId: string) => {
      const { data } = await alertRuleSendTest({ path: { id: ruleId }, throwOnError: true });
      return data;
    },
    onSuccess: (_data, ruleId) => {
      toastManager.add({
        id: `alert-rule-test:${ruleId}`,
        title: t`Test notification queued`,
        description: t`It reaches every channel and subscriber of this alert within a minute.`,
      });
    },
    meta: { errorTitle: t`Could not send a test notification` },
  });
};
