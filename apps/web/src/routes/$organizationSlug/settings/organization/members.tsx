import { createFileRoute } from "@tanstack/react-router";

import { invitationsQueryOptions, membersQueryOptions } from "@/features/settings/api";
import { SettingsPageFallback, SettingsPagePending } from "@/features/settings/components";
import { SettingsMembersPage } from "@/features/settings/pages";
import { preloadOrganizationQueries } from "@/libs/organization";

export const Route = createFileRoute("/$organizationSlug/settings/organization/members")({
  loader: ({ context }) =>
    preloadOrganizationQueries({
      context,
      load: (queryClient, organizationId) => [
        queryClient.query(membersQueryOptions(organizationId)),
        queryClient.query(invitationsQueryOptions(organizationId)),
      ],
    }),
  pendingComponent: SettingsPagePending,
  errorComponent: SettingsPageFallback,
  component: SettingsMembersPage,
});
