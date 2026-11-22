import { createFileRoute, redirect } from "@tanstack/react-router";

import { getOrganizationListOptions } from "@/libs/api";

export const Route = createFileRoute("/")({
  beforeLoad: async ({ context }) => {
    if (!context.session) {
      return;
    }

    const organizations = await context.queryClient.query({
      ...getOrganizationListOptions(),
      staleTime: "static",
    });

    const organization =
      organizations.find((item) => item.id === context.session?.session.activeOrganizationId) ??
      organizations[0];

    throw organization
      ? redirect({ to: "/$organizationSlug", params: { organizationSlug: organization.slug } })
      : redirect({ to: "/onboarding" });
  },
});
