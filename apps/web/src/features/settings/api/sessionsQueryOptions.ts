import { queryOptions } from "@tanstack/react-query";

import { authClient, unwrapAuthResult } from "@/libs/auth";

export const sessionsQueryOptions = () =>
  queryOptions({
    queryKey: [{ _id: "authListSessions" }],
    queryFn: async () =>
      unwrapAuthResult(await authClient.listSessions()).toSorted(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      ),
  });
