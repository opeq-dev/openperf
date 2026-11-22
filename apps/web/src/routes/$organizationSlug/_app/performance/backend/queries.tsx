import { createFileRoute } from "@tanstack/react-router";

import { queriesQuery } from "@/features/performance/api";
import { PerformancePagePending } from "@/features/performance/components";
import { LIST_PAGE_SIZE } from "@/features/performance/constants";
import { QueriesPage } from "@/features/performance/pages";
import { performanceQueriesInfiniteOptions } from "@/libs/api";
import { pageQueryRoute } from "@/libs/page-query";
import { offsetPaging } from "@/libs/react-query";

export const Route = createFileRoute("/$organizationSlug/_app/performance/backend/queries")({
  ...pageQueryRoute({
    query: queriesQuery,
    load: (queryClient, params) => [
      queryClient.infiniteQuery({
        ...performanceQueriesInfiniteOptions({ query: { ...params, limit: LIST_PAGE_SIZE } }),
        ...offsetPaging,
      }),
    ],
  }),
  pendingComponent: PerformancePagePending,
  component: QueriesPage,
});
