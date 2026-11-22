import { createFileRoute } from "@tanstack/react-router";

import { SettingsPageFallback, SettingsPagePending } from "@/features/settings/components";
import { SettingsProjectPage } from "@/features/settings/pages";

export const Route = createFileRoute(
  "/$organizationSlug/settings/organization/projects/$projectId",
)({
  pendingComponent: SettingsPagePending,
  errorComponent: SettingsPageFallback,
  component: SettingsProjectPage,
});
