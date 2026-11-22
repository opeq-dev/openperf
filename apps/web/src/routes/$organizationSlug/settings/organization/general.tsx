import { createFileRoute } from "@tanstack/react-router";

import { SettingsPageFallback, SettingsPagePending } from "@/features/settings/components";
import { SettingsOrganizationPage } from "@/features/settings/pages";

export const Route = createFileRoute("/$organizationSlug/settings/organization/general")({
  pendingComponent: SettingsPagePending,
  errorComponent: SettingsPageFallback,
  component: SettingsOrganizationPage,
});
