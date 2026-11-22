import { queryOptions } from "@tanstack/react-query";

import { authClient, unwrapAuthResult } from "@/libs/auth";

export const invitationQueryOptions = (id: string) =>
  queryOptions({
    queryKey: [{ _id: "authGetInvitation", query: { id } }],
    queryFn: async () =>
      unwrapAuthResult(await authClient.organization.getInvitation({ query: { id } })),
  });
