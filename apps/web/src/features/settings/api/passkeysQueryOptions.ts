import { queryOptions } from "@tanstack/react-query";

import { authClient, unwrapAuthResult } from "@/libs/auth";

export const passkeysQueryOptions = () =>
  queryOptions({
    queryKey: [{ _id: "authListPasskeys" }],
    queryFn: async () =>
      unwrapAuthResult(await authClient.passkey.listUserPasskeys()).toSorted(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
  });
