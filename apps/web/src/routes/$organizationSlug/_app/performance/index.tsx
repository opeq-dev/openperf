import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/$organizationSlug/_app/performance/")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/$organizationSlug/performance/backend", params });
  },
});
