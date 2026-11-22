import { createFileRoute, Outlet } from "@tanstack/react-router";

import { AppShell } from "@/widgets/app-shell";

const AppLayout = () => (
  <AppShell>
    <Outlet />
  </AppShell>
);

export const Route = createFileRoute("/$organizationSlug/_app")({
  component: AppLayout,
});
