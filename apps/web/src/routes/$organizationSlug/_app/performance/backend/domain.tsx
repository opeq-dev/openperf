import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { PerformancePagePending } from "@/features/performance/components";
import { buildDetailRoute, toDomainDetailQuery } from "@/features/performance/libs";
import { DomainPage, DomainPageFallback } from "@/features/performance/pages";
import { performanceDomainOptions } from "@/libs/api";
import { entitySearchSchema } from "@/libs/page-query";

export const Route = createFileRoute("/$organizationSlug/_app/performance/backend/domain")({
  ...buildDetailRoute({
    schema: entitySearchSchema.extend({ address: z.string().catch("") }),
    load: (queryClient, query) =>
      queryClient.query(performanceDomainOptions({ query: toDomainDetailQuery(query) })),
  }),
  errorComponent: DomainPageFallback,
  pendingComponent: PerformancePagePending,
  component: DomainPage,
});
