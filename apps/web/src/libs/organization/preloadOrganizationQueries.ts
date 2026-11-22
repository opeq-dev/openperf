import type { QueryClient } from "@tanstack/react-query";

interface PreloadOrganizationQueriesParams {
  context: { activeOrganizationId: null | string; queryClient: QueryClient };
  load: (queryClient: QueryClient, organizationId: string) => readonly Promise<unknown>[];
}

export const preloadOrganizationQueries = async ({
  context,
  load,
}: PreloadOrganizationQueriesParams) => {
  if (!context.activeOrganizationId) {
    return;
  }

  await Promise.all(load(context.queryClient, context.activeOrganizationId));
};
