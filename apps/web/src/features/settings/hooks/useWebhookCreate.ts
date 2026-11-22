import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useMutation } from "@tanstack/react-query";

import { matchOperation, webhookCreate, type WebhookCreate } from "@/libs/api";

export const useWebhookCreate = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (body: WebhookCreate) => {
      const { data } = await webhookCreate({ body, throwOnError: true });
      return data;
    },
    onSuccess: (webhook) =>
      toastManager.add({ title: t`Webhook created`, description: webhook.url }),
    meta: {
      errorTitle: t`Could not create webhook`,
      invalidates: matchOperation("webhookFindAll"),
    },
  });
};
