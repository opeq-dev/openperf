import type { QueryClient } from "@tanstack/react-query";

import { environmentListOptions } from "@/libs/api";

import { resolveLoaderScope } from "./resolveLoaderScope";
import { toPageParams } from "./toPageParams";
import { toScopeQuery } from "./toScopeQuery";
import type { PageQuery, PageSearch } from "./types";

interface PreloadPageQueryParams<TSearch extends PageSearch> {
  load: (params: { from: string; to: string } & Partial<TSearch>) => readonly Promise<unknown>[];
  query: PageQuery<TSearch>;
  queryClient: QueryClient;
  search: TSearch;
}

export const preloadPageQuery = async <TSearch extends PageSearch>({
  queryClient,
  search,
  query,
  load,
}: PreloadPageQueryParams<TSearch>) => {
  const scope = await resolveLoaderScope({
    queryClient,
    search,
  });

  if (!scope) {
    return undefined;
  }

  const params = toPageParams({ query, search, window: scope });

  await Promise.all([
    queryClient.query(environmentListOptions({ query: toScopeQuery(params) })),
    ...load(params),
  ]);

  return { now: scope.now };
};
