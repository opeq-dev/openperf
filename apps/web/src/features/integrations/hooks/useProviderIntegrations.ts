import { useSuspenseQuery } from "@tanstack/react-query";

import {
  integrationFindAllOptions,
  type IntegrationProvider,
  integrationProvidersOptions,
  type IntegrationSummary,
} from "@/libs/api";

export const useProviderIntegrations = <P extends IntegrationProvider>(provider: P) => {
  const integrations = useSuspenseQuery(integrationFindAllOptions());
  const availability = useSuspenseQuery(integrationProvidersOptions());

  return {
    items: integrations.data.filter(
      (integration): integration is { provider: P } & IntegrationSummary =>
        integration.provider === provider,
    ),
    connect: availability.data.find((item) => item.provider === provider)?.connect ?? null,
  };
};
