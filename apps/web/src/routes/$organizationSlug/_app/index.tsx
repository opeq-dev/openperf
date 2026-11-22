import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/$organizationSlug/_app/")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/$organizationSlug/errors", params });
  },
});
