import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/$organizationSlug/settings/")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/$organizationSlug/settings/account", params });
  },
});
