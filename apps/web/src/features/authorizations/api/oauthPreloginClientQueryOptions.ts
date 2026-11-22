import { queryOptions } from "@tanstack/react-query";

import { readOAuthQuery } from "@/functions/isomorphic";
import { authClient, unwrapAuthResult } from "@/libs/auth";

export const oauthPreloginClientQueryOptions = (clientId: string) =>
  queryOptions({
    queryKey: [{ _id: "authOAuthPreloginClient", clientId }],
    queryFn: async () =>
      unwrapAuthResult(
        await authClient.oauth2.publicClientPrelogin({
          client_id: clientId,
          oauth_query: readOAuthQuery(),
        }),
      ),
  });
