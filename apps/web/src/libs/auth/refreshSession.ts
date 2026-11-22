import type { QueryClient } from "@tanstack/react-query";

import { sessionQueryOptions } from "./sessionQueryOptions";

export const refreshSession = (queryClient: QueryClient) =>
  queryClient.query({ ...sessionQueryOptions(), staleTime: 0 });
