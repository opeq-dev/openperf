import { createFileRoute, Outlet } from "@tanstack/react-router";

import { SettingsShell } from "@/widgets/settings-shell";

const SettingsLayout = () => (
  <SettingsShell>
    <Outlet />
  </SettingsShell>
);

export const Route = createFileRoute("/$organizationSlug/settings")({
  component: SettingsLayout,
});
