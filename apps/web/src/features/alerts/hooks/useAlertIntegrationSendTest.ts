import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useMutation } from "@tanstack/react-query";

import { integrationSendTest, matchOperation } from "@/libs/api";

export const useAlertIntegrationSendTest = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await integrationSendTest({ path: { id }, throwOnError: true });
      return data;
    },
    onSuccess: (result, id) =>
      toastManager.add({
        id: `alert-integration-test:${id}`,
        ...(result.delivered
          ? {
              title: t`Test message sent`,
              description: t`Check the channel for the message.`,
            }
          : {
              title: t`Test message failed`,
              description: result.error ?? t`The channel did not accept the message.`,
              type: "danger",
            }),
      }),
    meta: {
      errorTitle: t`Could not send a test message`,
      invalidates: matchOperation("integrationFindAll"),
    },
  });
};
