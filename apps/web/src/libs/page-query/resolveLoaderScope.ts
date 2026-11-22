import type { QueryClient } from "@tanstack/react-query";

import { sessionQueryOptions } from "@/libs/auth";
import { resolveTimeWindow, type TimeWindowSearch } from "@/libs/time-window";

import { DEFAULT_TIME_RANGE } from "./constants";

export interface LoaderScope {
  from: string;
  now: number;
  to: string;
}

interface ResolveLoaderScopeParams {
  queryClient: QueryClient;
  search: Record<string, unknown> & TimeWindowSearch;
}

export const resolveLoaderScope = async ({
  queryClient,
  search,
}: ResolveLoaderScopeParams): Promise<LoaderScope | null> => {
  const session = await queryClient
    .query({ ...sessionQueryOptions(), staleTime: "static" })
    .catch(() => null);

  if (!session) {
    return null;
  }

  const now = Date.now();
  const window = resolveTimeWindow({ search, defaultRange: DEFAULT_TIME_RANGE, now });
  return { from: window.from, to: window.to, now };
};
