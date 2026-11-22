import { createFileRoute } from "@tanstack/react-router";

import { SettingsPreferencesPage } from "@/features/settings/pages";

export const Route = createFileRoute("/$organizationSlug/settings/account/preferences")({
  component: SettingsPreferencesPage,
});
