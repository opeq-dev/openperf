import { useMutation } from "@tanstack/react-query";

import { integrationRemove, matchOperation } from "@/libs/api";

interface UseIntegrationDisconnectParams {
  errorTitle: string;
  successDescription: string;
  successTitle: string;
}

export const useIntegrationDisconnect = (params: UseIntegrationDisconnectParams) =>
  useMutation({
    mutationFn: async (id: string) => {
      const { data } = await integrationRemove({ path: { id }, throwOnError: true });
      return data;
    },
    meta: {
      errorTitle: params.errorTitle,
      invalidates: matchOperation("integrationFindAll", "alertRuleFindAll", "alertRuleFindOne"),
      successToast: { title: params.successTitle, description: params.successDescription },
    },
  });
