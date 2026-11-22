import { createFileRoute } from "@tanstack/react-router";

import { performanceDashboardQuery } from "@/features/performance/api";
import { PerformancePagePending } from "@/features/performance/components";
import { FrontendOverviewPage } from "@/features/performance/pages";
import { performanceFrontendOverviewOptions } from "@/libs/api";
import { pageQueryRoute } from "@/libs/page-query";

export const Route = createFileRoute("/$organizationSlug/_app/performance/frontend/")({
  ...pageQueryRoute({
    query: performanceDashboardQuery,
    load: (queryClient, query) => [
      queryClient.query(performanceFrontendOverviewOptions({ query })),
    ],
  }),
  pendingComponent: PerformancePagePending,
  component: FrontendOverviewPage,
});
