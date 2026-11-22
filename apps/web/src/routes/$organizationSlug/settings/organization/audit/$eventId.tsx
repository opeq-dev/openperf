import { createFileRoute } from "@tanstack/react-router";

import { AuditEventPageFallback, SettingsAuditEventPage } from "@/features/audit-log/pages";
import { SettingsPagePending } from "@/features/settings/components";
import { auditLogFindEventOptions } from "@/libs/api";
import { preloadOrganizationQueries } from "@/libs/organization";

export const Route = createFileRoute("/$organizationSlug/settings/organization/audit/$eventId")({
  loader: ({ context, params }) =>
    preloadOrganizationQueries({
      context,
      load: (queryClient) => [
        queryClient.query(auditLogFindEventOptions({ path: { id: params.eventId } })),
      ],
    }),
  pendingComponent: SettingsPagePending,
  errorComponent: AuditEventPageFallback,
  component: SettingsAuditEventPage,
});
