import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useMutation } from "@tanstack/react-query";

import { matchOperation, webhookSendTest } from "@/libs/api";

export const useWebhookSendTest = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (webhookId: string) => {
      const { data } = await webhookSendTest({ path: { id: webhookId }, throwOnError: true });
      return data;
    },
    onSuccess: (_data, webhookId) => {
      toastManager.add({
        id: `webhook-test:${webhookId}`,
        title: t`Test event queued`,
        description: t`It shows up in the deliveries below within a minute.`,
      });
    },
    meta: {
      errorTitle: t`Could not send a test event`,
      invalidates: matchOperation("webhookFindDeliveries"),
    },
  });
};
