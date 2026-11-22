import { createFileRoute, notFound } from "@tanstack/react-router";
import { z } from "zod";

import { preloadIntegrationSettings } from "@/features/settings/api";
import { SettingsPageFallback, SettingsPagePending } from "@/features/settings/components";
import { SettingsIntegrationNotFound, SettingsIntegrationPage } from "@/features/settings/pages";
import { integrationProvidersOptions, zIntegrationProvider } from "@/libs/api";
import { preloadOrganizationQueries } from "@/libs/organization";
import { searchString } from "@/libs/page-query";

const connectResultSearchSchema = z.object({
  connected: searchString,
  error: searchString,
});

export const Route = createFileRoute(
  "/$organizationSlug/settings/organization/integrations/$integration",
)({
  params: {
    parse: (params) => {
      const integration = zIntegrationProvider.safeParse(params.integration).data;

      if (!integration) {
        throw notFound();
      }

      return { integration };
    },
  },
  validateSearch: connectResultSearchSchema,
  loader: ({ context, params }) =>
    preloadOrganizationQueries({
      context,
      load: (queryClient) => [
        queryClient.query(integrationProvidersOptions()),
        preloadIntegrationSettings({ queryClient, provider: params.integration }),
      ],
    }),
  pendingComponent: SettingsPagePending,
  errorComponent: SettingsPageFallback,
  notFoundComponent: SettingsIntegrationNotFound,
  component: SettingsIntegrationPage,
});
