import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { PerformancePagePending } from "@/features/performance/components";
import { buildDetailRoute, toQueryDetailQuery } from "@/features/performance/libs";
import { QueryPage, QueryPageFallback } from "@/features/performance/pages";
import { performanceQueryOptions } from "@/libs/api";
import { entitySearchSchema } from "@/libs/page-query";

export const Route = createFileRoute("/$organizationSlug/_app/performance/backend/query")({
  ...buildDetailRoute({
    schema: entitySearchSchema.extend({
      description: z.string().catch(""),
      dbSystem: z.string().catch(""),
    }),
    load: (queryClient, query) =>
      queryClient.query(performanceQueryOptions({ query: toQueryDetailQuery(query) })),
  }),
  errorComponent: QueryPageFallback,
  pendingComponent: PerformancePagePending,
  component: QueryPage,
});
