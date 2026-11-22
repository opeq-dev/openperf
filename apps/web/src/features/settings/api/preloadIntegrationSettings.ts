import type { QueryClient } from "@tanstack/react-query";

import { isIssueProvider } from "@/features/issues/libs";
import { isCodeProvider } from "@/features/source-control/libs";
import {
  codeMappingFindAllOptions,
  integrationFindAllOptions,
  type IntegrationProvider,
  integrationRepositoriesOptions,
  integrationTeamsOptions,
} from "@/libs/api";

interface PreloadIntegrationSettingsParams {
  provider: IntegrationProvider;
  queryClient: QueryClient;
}

export const preloadIntegrationSettings = async ({
  queryClient,
  provider,
}: PreloadIntegrationSettingsParams) => {
  const ids = (await queryClient.query(integrationFindAllOptions()))
    .filter((integration) => integration.provider === provider)
    .map((integration) => integration.id);

  if (isCodeProvider(provider)) {
    await Promise.all([
      queryClient.query(codeMappingFindAllOptions()),
      ...ids.map((id) => queryClient.query(integrationRepositoriesOptions({ path: { id } }))),
    ]);
  }

  if (isIssueProvider(provider)) {
    ids.forEach(
      (id) =>
        void queryClient.query(integrationTeamsOptions({ path: { id } })).catch(() => undefined),
    );
  }
};
