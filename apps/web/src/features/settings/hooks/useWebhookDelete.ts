import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { matchOperation, webhookRemove } from "@/libs/api";

export const useWebhookDelete = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (webhookId: string) => {
      const { data } = await webhookRemove({ path: { id: webhookId }, throwOnError: true });
      return data;
    },
    meta: {
      errorTitle: t`Could not delete webhook`,
      invalidates: matchOperation("webhookFindAll"),
      successToast: {
        title: t`Webhook deleted`,
        description: t`The endpoint no longer gets events.`,
      },
    },
  });
};
