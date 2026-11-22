import { createFileRoute, retainSearchParams } from "@tanstack/react-router";
import { z } from "zod";

import { preloadErrorOccurrence } from "@/features/errors/api";
import { OCCURRENCE_SERIES_BUCKETS } from "@/features/errors/constants";
import { toReleasesQuery } from "@/features/errors/libs";
import { ErrorPage, ErrorPageFallback } from "@/features/errors/pages";
import {
  errorCommitFindSuspectCommitOptions,
  errorFindOneOptions,
  errorReleaseFindReleasesOptions,
  errorSeriesOptions,
  errorStatsOptions,
  releaseFindAllOptions,
} from "@/libs/api";
import {
  ENTITY_RETAINED_SEARCH_KEYS,
  entitySearchSchema,
  resolveLoaderScope,
  toEntityTimeSearch,
} from "@/libs/page-query";

const errorGroupSearchSchema = entitySearchSchema.extend({
  occurrence: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/$organizationSlug/_app/errors/$id")({
  validateSearch: errorGroupSearchSchema,
  search: { middlewares: [retainSearchParams(ENTITY_RETAINED_SEARCH_KEYS)] },
  loaderDeps: ({ search: { projectIds, from, to, range, window } }) => ({
    projectIds,
    from,
    to,
    range,
    window,
  }),
  loader: async ({ context, deps, params, location }) => {
    const scope = await resolveLoaderScope({
      queryClient: context.queryClient,
      search: toEntityTimeSearch(deps),
    });

    if (!scope) {
      return undefined;
    }

    await Promise.all([
      context.queryClient
        .query({ ...errorFindOneOptions({ path: { id: params.id } }), staleTime: "static" })
        .then((error) =>
          context.queryClient
            .query(
              releaseFindAllOptions({
                query: toReleasesQuery({
                  from: scope.from,
                  to: scope.to,
                  projectIds: [error.projectId],
                }),
              }),
            )
            .catch(() => undefined),
        ),
      context.queryClient
        .query(
          errorSeriesOptions({
            path: { id: params.id },
            query: { from: scope.from, to: scope.to, buckets: OCCURRENCE_SERIES_BUCKETS },
          }),
        )
        .catch(() => undefined),
      preloadErrorOccurrence({
        queryClient: context.queryClient,
        errorId: params.id,
        eventId: errorGroupSearchSchema.safeParse(location?.search).data?.occurrence,
        from: scope.from,
        to: scope.to,
      }),
      context.queryClient
        .query(
          errorStatsOptions({ path: { id: params.id }, query: { from: scope.from, to: scope.to } }),
        )
        .catch(() => undefined),
      context.queryClient
        .query(errorReleaseFindReleasesOptions({ path: { id: params.id } }))
        .catch(() => undefined),
      context.queryClient
        .query(errorCommitFindSuspectCommitOptions({ path: { id: params.id } }))
        .catch(() => undefined),
    ]);

    return { now: scope.now };
  },
  errorComponent: ErrorPageFallback,
  component: ErrorPage,
});
