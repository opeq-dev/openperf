import { queryOptions } from "@tanstack/react-query";

import { authClient, unwrapAuthResult } from "@/libs/auth";

export const activeMemberQueryOptions = (organizationId: string) =>
  queryOptions({
    queryKey: [{ _id: "authGetActiveMember", organizationId }],
    queryFn: async () =>
      unwrapAuthResult(
        await authClient.organization.getActiveMemberRole({ query: { organizationId } }),
      ),
    staleTime: Infinity,
    gcTime: Infinity,
  });
