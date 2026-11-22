import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import {
  type IntegrationSettingsUpdate,
  integrationUpdateSettings,
  matchOperation,
} from "@/libs/api";

export const useIssueUpdateSettings = (integrationId: string) => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (body: IntegrationSettingsUpdate) => {
      const { data } = await integrationUpdateSettings({
        path: { id: integrationId },
        body,
        throwOnError: true,
      });

      return data;
    },
    meta: {
      errorTitle: t`Could not save the default team`,
      invalidates: matchOperation("integrationFindAll"),
    },
  });
};
