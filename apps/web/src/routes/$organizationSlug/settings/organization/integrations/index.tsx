import { createFileRoute } from "@tanstack/react-router";

import { SettingsPageFallback, SettingsPagePending } from "@/features/settings/components";
import { SettingsIntegrationsPage } from "@/features/settings/pages";
import { integrationFindAllOptions, integrationProvidersOptions } from "@/libs/api";
import { preloadOrganizationQueries } from "@/libs/organization";

export const Route = createFileRoute("/$organizationSlug/settings/organization/integrations/")({
  loader: ({ context }) =>
    preloadOrganizationQueries({
      context,
      load: (queryClient) => [
        queryClient.query(integrationFindAllOptions()),
        queryClient.query(integrationProvidersOptions()),
      ],
    }),
  pendingComponent: SettingsPagePending,
  errorComponent: SettingsPageFallback,
  component: SettingsIntegrationsPage,
});
