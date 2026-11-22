import { createFileRoute } from "@tanstack/react-router";

import { performanceDashboardQuery } from "@/features/performance/api";
import { PerformancePagePending } from "@/features/performance/components";
import { BackendOverviewPage } from "@/features/performance/pages";
import { performanceBackendOverviewOptions } from "@/libs/api";
import { pageQueryRoute } from "@/libs/page-query";

export const Route = createFileRoute("/$organizationSlug/_app/performance/backend/")({
  ...pageQueryRoute({
    query: performanceDashboardQuery,
    load: (queryClient, query) => [queryClient.query(performanceBackendOverviewOptions({ query }))],
  }),
  pendingComponent: PerformancePagePending,
  component: BackendOverviewPage,
});
