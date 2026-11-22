import { queryOptions } from "@tanstack/react-query";

import { authClient, unwrapAuthResult } from "@/libs/auth";

export const invitationsQueryOptions = (organizationId: string) =>
  queryOptions({
    queryKey: [{ _id: "authListInvitations", organizationId }],
    queryFn: async () =>
      unwrapAuthResult(
        await authClient.organization.listInvitations({ query: { organizationId } }),
      ).filter((invitation) => invitation.status === "pending"),
  });
