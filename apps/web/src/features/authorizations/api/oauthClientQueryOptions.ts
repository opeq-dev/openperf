import { queryOptions } from "@tanstack/react-query";

import { authClient, unwrapAuthResult } from "@/libs/auth";

export const oauthClientQueryOptions = (clientId: string) =>
  queryOptions({
    queryKey: [{ _id: "authOAuthPublicClient", clientId }],
    queryFn: async () =>
      unwrapAuthResult(await authClient.oauth2.publicClient({ query: { client_id: clientId } })),
  });
