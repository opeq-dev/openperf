import { createFileRoute } from "@tanstack/react-router";

import { domainsQuery } from "@/features/performance/api";
import { PerformancePagePending } from "@/features/performance/components";
import { LIST_PAGE_SIZE } from "@/features/performance/constants";
import { DomainsPage } from "@/features/performance/pages";
import { performanceDomainsInfiniteOptions } from "@/libs/api";
import { pageQueryRoute } from "@/libs/page-query";
import { offsetPaging } from "@/libs/react-query";

export const Route = createFileRoute("/$organizationSlug/_app/performance/backend/outbound")({
  ...pageQueryRoute({
    query: domainsQuery,
    load: (queryClient, params) => [
      queryClient.infiniteQuery({
        ...performanceDomainsInfiniteOptions({ query: { ...params, limit: LIST_PAGE_SIZE } }),
        ...offsetPaging,
      }),
    ],
  }),
  pendingComponent: PerformancePagePending,
  component: DomainsPage,
});
