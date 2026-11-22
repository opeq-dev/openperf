import { createFileRoute } from "@tanstack/react-router";

import { AlertRulesPage } from "@/features/alerts/pages";
import { SettingsPageFallback, SettingsPagePending } from "@/features/settings/components";
import { alertRuleFindAllOptions } from "@/libs/api";
import { preloadOrganizationQueries } from "@/libs/organization";

export const Route = createFileRoute("/$organizationSlug/settings/organization/alerts/")({
  loader: ({ context }) =>
    preloadOrganizationQueries({
      context,
      load: (queryClient) => [queryClient.query(alertRuleFindAllOptions())],
    }),
  pendingComponent: SettingsPagePending,
  errorComponent: SettingsPageFallback,
  component: AlertRulesPage,
});
