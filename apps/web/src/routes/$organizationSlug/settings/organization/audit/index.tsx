import { createFileRoute } from "@tanstack/react-router";

import { auditLogSearchSchema } from "@/features/audit-log/api";
import { preloadAuditLog } from "@/features/audit-log/libs";
import { SettingsAuditPage } from "@/features/audit-log/pages";
import { SettingsPageFallback, SettingsPagePending } from "@/features/settings/components";

export const Route = createFileRoute("/$organizationSlug/settings/organization/audit/")({
  validateSearch: auditLogSearchSchema,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => preloadAuditLog({ context, search: deps }),
  pendingComponent: SettingsPagePending,
  errorComponent: SettingsPageFallback,
  component: SettingsAuditPage,
});
