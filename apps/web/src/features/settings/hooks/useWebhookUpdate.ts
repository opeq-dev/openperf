import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { matchOperation, webhookUpdate, type WebhookUpdate } from "@/libs/api";

export const useWebhookUpdate = (webhookId: string, errors: "inline" | "toast" = "toast") => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (body: WebhookUpdate) => {
      const { data } = await webhookUpdate({ path: { id: webhookId }, body, throwOnError: true });
      return data;
    },
    meta: {
      errorTitle: errors === "toast" ? t`Could not save webhook` : undefined,
      invalidates: matchOperation("webhookFindAll", "webhookFindOne"),
    },
  });
};
