import { createFileRoute } from "@tanstack/react-router";

import { SettingsPageFallback, SettingsPagePending } from "@/features/settings/components";
import { SettingsApiPage } from "@/features/settings/pages";
import { apiTokenFindAllOptions, mcpSettingsFindOptions, webhookFindAllOptions } from "@/libs/api";
import { activeMemberQueryOptions, preloadOrganizationQueries } from "@/libs/organization";

export const Route = createFileRoute("/$organizationSlug/settings/organization/api/")({
  loader: ({ context }) =>
    preloadOrganizationQueries({
      context,
      load: (queryClient, organizationId) => [
        queryClient.query(apiTokenFindAllOptions()),
        queryClient.query(mcpSettingsFindOptions()),
        queryClient
          .query(activeMemberQueryOptions(organizationId))
          .then((member) =>
            member.role === "owner" ? queryClient.query(webhookFindAllOptions()) : null,
          ),
      ],
    }),
  pendingComponent: SettingsPagePending,
  errorComponent: SettingsPageFallback,
  component: SettingsApiPage,
});
