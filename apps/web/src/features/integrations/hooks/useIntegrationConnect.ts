import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { integrationConnect, type IntegrationProvider } from "@/libs/api";

export const useIntegrationConnect = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (provider: IntegrationProvider) => {
      const { data } = await integrationConnect({ path: { provider }, throwOnError: true });
      return data;
    },
    meta: { errorTitle: t`Could not start the connection` },
  });
};
