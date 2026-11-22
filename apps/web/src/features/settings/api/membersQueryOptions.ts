import { queryOptions } from "@tanstack/react-query";

import { authClient, unwrapAuthResult } from "@/libs/auth";

export const membersQueryOptions = (organizationId: string) =>
  queryOptions({
    queryKey: [{ _id: "authListMembers", organizationId }],
    queryFn: async () =>
      unwrapAuthResult(
        await authClient.organization.listMembers({ query: { organizationId, limit: 1000 } }),
      ).members,
  });
