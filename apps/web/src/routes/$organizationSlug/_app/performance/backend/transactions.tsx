import { createFileRoute } from "@tanstack/react-router";

import { transactionsQuery } from "@/features/performance/api";
import { PerformancePagePending } from "@/features/performance/components";
import { toTransactionListQuery } from "@/features/performance/libs";
import { TransactionsPage } from "@/features/performance/pages";
import { performanceTransactionsInfiniteOptions } from "@/libs/api";
import { pageQueryRoute } from "@/libs/page-query";
import { offsetPaging } from "@/libs/react-query";

export const Route = createFileRoute("/$organizationSlug/_app/performance/backend/transactions")({
  ...pageQueryRoute({
    query: transactionsQuery,
    load: (queryClient, params) => [
      queryClient.infiniteQuery({
        ...performanceTransactionsInfiniteOptions({
          query: toTransactionListQuery("backend", params),
        }),
        ...offsetPaging,
      }),
    ],
  }),
  pendingComponent: PerformancePagePending,
  component: () => <TransactionsPage section="backend" />,
});
