import type { QueryClient } from "@tanstack/react-query";
import { notFound, redirect, rootRouteId } from "@tanstack/react-router";

import { apiOrganizationId } from "@/functions/isomorphic";
import { getOrganizationListOptions, matchOperation, type Session } from "@/libs/api";

interface EnsureOrganizationParams {
  organizationSlug: string;
  preload: boolean;
  queryClient: QueryClient;
  session: { session: Session } | null;
}

export const ensureOrganization = async ({
  queryClient,
  session,
  organizationSlug,
  preload,
}: EnsureOrganizationParams): Promise<{ activeOrganizationId: null | string }> => {
  if (!session) {
    return { activeOrganizationId: null };
  }

  const organizations = await queryClient.query({
    ...getOrganizationListOptions(),
    staleTime: "static",
  });

  if (!organizations[0]) {
    throw redirect({ to: "/onboarding" });
  }

  const organization =
    organizations.find((item) => item.slug === organizationSlug) ??
    (await queryClient.query({ ...getOrganizationListOptions(), staleTime: 0 })).find(
      (item) => item.slug === organizationSlug,
    );

  if (!organization) {
    throw notFound({ routeId: rootRouteId });
  }

  if (preload) {
    return { activeOrganizationId: organization.id };
  }

  const previous = apiOrganizationId.read();

  if (previous && previous !== organization.id) {
    queryClient.removeQueries({
      predicate: (query) =>
        !matchOperation("authGetSession", "getOrganizationList").predicate(query),
    });
  }

  apiOrganizationId.write(organization.id);
  return { activeOrganizationId: organization.id };
};
