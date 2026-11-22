import { createFileRoute } from "@tanstack/react-router";

import { SettingsPageFallback, SettingsPagePending } from "@/features/settings/components";
import { SettingsProjectsPage } from "@/features/settings/pages";

export const Route = createFileRoute("/$organizationSlug/settings/organization/projects/")({
  pendingComponent: SettingsPagePending,
  errorComponent: SettingsPageFallback,
  component: SettingsProjectsPage,
});
