import { createFileRoute, Outlet } from "@tanstack/react-router";

import { RouteErrorPage } from "@/features/route-errors/pages";
import { projectFindAllOptions } from "@/libs/api";
import {
  activeMemberQueryOptions,
  ensureOrganization,
  preloadOrganizationQueries,
} from "@/libs/organization";
import { OrganizationPending, OrganizationProvider } from "@/providers/organization-provider";

const OrganizationLayout = () => (
  <OrganizationProvider>
    <Outlet />
  </OrganizationProvider>
);

export const Route = createFileRoute("/$organizationSlug")({
  beforeLoad: ({ context, params, preload }) =>
    ensureOrganization({
      queryClient: context.queryClient,
      session: context.session,
      organizationSlug: params.organizationSlug,
      preload,
    }),
  loader: ({ context }) =>
    preloadOrganizationQueries({
      context,
      load: (queryClient, organizationId) => [
        queryClient.query(projectFindAllOptions()),
        queryClient.query(activeMemberQueryOptions(organizationId)),
      ],
    }),
  pendingComponent: OrganizationPending,
  errorComponent: RouteErrorPage,
  component: OrganizationLayout,
});
