import { createFileRoute } from "@tanstack/react-router";

import { environmentsQueryOptions } from "@/features/settings/api";
import { SettingsPageFallback, SettingsPagePending } from "@/features/settings/components";
import { SettingsEnvironmentsPage } from "@/features/settings/pages";
import { preloadOrganizationQueries } from "@/libs/organization";

export const Route = createFileRoute("/$organizationSlug/settings/organization/environments")({
  loader: ({ context }) =>
    preloadOrganizationQueries({
      context,
      load: (queryClient) => [queryClient.query(environmentsQueryOptions())],
    }),
  pendingComponent: SettingsPagePending,
  errorComponent: SettingsPageFallback,
  component: SettingsEnvironmentsPage,
});
