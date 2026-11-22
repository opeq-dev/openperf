import { createFileRoute } from "@tanstack/react-router";

import { SettingsNewProjectPage } from "@/features/settings/pages";

export const Route = createFileRoute("/$organizationSlug/settings/organization/projects/new")({
  component: SettingsNewProjectPage,
});
