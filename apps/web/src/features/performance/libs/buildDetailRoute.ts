import type { QueryClient } from "@tanstack/react-query";
import { retainSearchParams } from "@tanstack/react-router";
import type { z } from "zod";

import {
  allowMissingOnStay,
  ENTITY_RETAINED_SEARCH_KEYS,
  type entitySearchSchema,
  resolveLoaderScope,
  toEntityTimeSearch,
} from "@/libs/page-query";

interface BuildDetailRouteParams<TSchema extends EntitySchema> {
  load: (
    queryClient: QueryClient,
    query: { from: string; to: string } & z.output<TSchema>,
  ) => Promise<unknown>;
  schema: TSchema;
}

interface DetailLoaderParams<TSearch> {
  cause: "enter" | "preload" | "stay";
  context: { queryClient: QueryClient };
  deps: TSearch;
}

type EntitySchema = z.ZodType<z.output<typeof entitySearchSchema>>;

export const buildDetailRoute = <TSchema extends EntitySchema>({
  load,
  schema,
}: BuildDetailRouteParams<TSchema>) => {
  return {
    validateSearch: schema,
    search: {
      middlewares: [retainSearchParams<z.output<TSchema>>(ENTITY_RETAINED_SEARCH_KEYS)],
    },
    loaderDeps: ({ search }: { search: z.output<TSchema> }) => search,
    loader: async ({ cause, context, deps }: DetailLoaderParams<z.output<TSchema>>) => {
      const scope = await resolveLoaderScope({
        queryClient: context.queryClient,
        search: toEntityTimeSearch(deps),
      });

      if (!scope) {
        return undefined;
      }

      await load(context.queryClient, { ...deps, from: scope.from, to: scope.to }).catch(
        allowMissingOnStay(cause),
      );

      return { now: scope.now };
    },
  };
};
