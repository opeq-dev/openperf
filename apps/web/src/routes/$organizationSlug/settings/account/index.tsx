import { createFileRoute } from "@tanstack/react-router";

import { passkeysQueryOptions, sessionsQueryOptions } from "@/features/settings/api";
import { SettingsPageFallback, SettingsPagePending } from "@/features/settings/components";
import { SettingsAccountPage } from "@/features/settings/pages";
import { preloadOrganizationQueries } from "@/libs/organization";

export const Route = createFileRoute("/$organizationSlug/settings/account/")({
  loader: ({ context }) =>
    preloadOrganizationQueries({
      context,
      load: (queryClient) => [
        queryClient.query(passkeysQueryOptions()),
        queryClient.query(sessionsQueryOptions()),
      ],
    }),
  pendingComponent: SettingsPagePending,
  errorComponent: SettingsPageFallback,
  component: SettingsAccountPage,
});
