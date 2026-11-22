import { createFileRoute } from "@tanstack/react-router";

import { AlertRuleNewPage } from "@/features/alerts/pages";
import { SettingsPageFallback, SettingsPagePending } from "@/features/settings/components";
import { integrationFindAllOptions } from "@/libs/api";
import { preloadOrganizationQueries } from "@/libs/organization";

export const Route = createFileRoute("/$organizationSlug/settings/organization/alerts/new")({
  loader: ({ context }) =>
    preloadOrganizationQueries({
      context,
      load: (queryClient) => [queryClient.query(integrationFindAllOptions())],
    }),
  pendingComponent: SettingsPagePending,
  errorComponent: SettingsPageFallback,
  component: AlertRuleNewPage,
});
