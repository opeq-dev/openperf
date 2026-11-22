import type { QueryClient } from "@tanstack/react-query";
import { retainSearchParams } from "@tanstack/react-router";

import { PageQueryFallback } from "@/components/page-query-fallback";

import { RETAINED_SEARCH_KEYS } from "./constants";
import { preloadPageQuery } from "./preloadPageQuery";
import type { PageQuery, PageSearch } from "./types";

interface PageQueryRouteParams<TSearch extends PageSearch, TSchema> {
  load: (
    queryClient: QueryClient,
    params: { from: string; to: string } & Partial<TSearch>,
  ) => readonly Promise<unknown>[];
  query: { schema: TSchema } & PageQuery<TSearch>;
}

export const pageQueryRoute = <TSearch extends PageSearch, TSchema>({
  query,
  load,
}: PageQueryRouteParams<TSearch, TSchema>) => ({
  validateSearch: query.schema,
  search: { middlewares: [retainSearchParams<TSearch>(RETAINED_SEARCH_KEYS)] },
  loaderDeps: ({ search }: { search: TSearch }) => search,
  loader: ({ context, deps }: { context: { queryClient: QueryClient }; deps: TSearch }) =>
    preloadPageQuery({
      queryClient: context.queryClient,
      search: deps,
      query,
      load: (params) => load(context.queryClient, params),
    }),
  errorComponent: PageQueryFallback,
});
