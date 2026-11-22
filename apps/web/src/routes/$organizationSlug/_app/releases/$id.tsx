import { createFileRoute, retainSearchParams } from "@tanstack/react-router";

import { RELEASE_ISSUES_PAGE_SIZE } from "@/features/releases/constants";
import { ReleasePage, ReleasePageFallback } from "@/features/releases/pages";
import {
  releaseFindDeploysOptions,
  releaseFindHealthOptions,
  releaseFindIssuesInfiniteOptions,
  releaseFindOneOptions,
  releaseSeriesOptions,
} from "@/libs/api";
import {
  ENTITY_RETAINED_SEARCH_KEYS,
  entitySearchSchema,
  resolveLoaderScope,
  toEntityTimeSearch,
} from "@/libs/page-query";
import { offsetPaging } from "@/libs/react-query";

export const Route = createFileRoute("/$organizationSlug/_app/releases/$id")({
  validateSearch: entitySearchSchema,
  search: { middlewares: [retainSearchParams(ENTITY_RETAINED_SEARCH_KEYS)] },
  loaderDeps: ({ search: { projectIds, from, to, range, window } }) => ({
    projectIds,
    from,
    to,
    range,
    window,
  }),
  loader: async ({ context, deps, params }) => {
    const scope = await resolveLoaderScope({
      queryClient: context.queryClient,
      search: toEntityTimeSearch(deps),
    });

    if (!scope) {
      return undefined;
    }

    const path = { id: params.id };

    await Promise.all([
      context.queryClient.query({ ...releaseFindOneOptions({ path }), staleTime: "static" }),
      context.queryClient
        .query(releaseSeriesOptions({ path, query: { from: scope.from, to: scope.to } }))
        .catch(() => undefined),
      context.queryClient.query(releaseFindHealthOptions({ path })).catch(() => undefined),
      context.queryClient.query(releaseFindDeploysOptions({ path })).catch(() => undefined),
      context.queryClient
        .infiniteQuery({
          ...releaseFindIssuesInfiniteOptions({
            path,
            query: { limit: RELEASE_ISSUES_PAGE_SIZE },
          }),
          ...offsetPaging,
        })
        .catch(() => undefined),
    ]);
    return { now: scope.now };
  },
  errorComponent: ReleasePageFallback,
  component: ReleasePage,
});
