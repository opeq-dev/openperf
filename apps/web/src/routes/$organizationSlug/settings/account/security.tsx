import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/$organizationSlug/settings/account/security")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/$organizationSlug/settings/account", params, replace: true });
  },
});
