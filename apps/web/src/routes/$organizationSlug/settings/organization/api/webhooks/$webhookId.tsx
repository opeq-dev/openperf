import { createFileRoute } from "@tanstack/react-router";

import { SettingsPagePending } from "@/features/settings/components";
import { SettingsWebhookPage, SettingsWebhookPageFallback } from "@/features/settings/pages";
import { webhookFindOneOptions } from "@/libs/api";
import { preloadOrganizationQueries } from "@/libs/organization";

export const Route = createFileRoute(
  "/$organizationSlug/settings/organization/api/webhooks/$webhookId",
)({
  loader: ({ context, params }) =>
    preloadOrganizationQueries({
      context,
      load: (queryClient) => [
        queryClient.query(webhookFindOneOptions({ path: { id: params.webhookId } })),
      ],
    }),
  pendingComponent: SettingsPagePending,
  errorComponent: SettingsWebhookPageFallback,
  component: SettingsWebhookPage,
});
