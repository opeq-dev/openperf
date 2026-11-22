import { createFileRoute } from "@tanstack/react-router";

import { SettingsPageFallback, SettingsPagePending } from "@/features/settings/components";
import { SettingsNotificationsPage } from "@/features/settings/pages";
import { alertRuleFindAllOptions } from "@/libs/api";
import { preloadOrganizationQueries } from "@/libs/organization";

export const Route = createFileRoute("/$organizationSlug/settings/account/notifications/")({
  loader: ({ context }) =>
    preloadOrganizationQueries({
      context,
      load: (queryClient) => [queryClient.query(alertRuleFindAllOptions())],
    }),
  pendingComponent: SettingsPagePending,
  errorComponent: SettingsPageFallback,
  component: SettingsNotificationsPage,
});
