import { createFileRoute } from "@tanstack/react-router";

import { PerformancePagePending } from "@/features/performance/components";
import { buildTransactionRoute } from "@/features/performance/libs";
import { TransactionPage, TransactionPageFallback } from "@/features/performance/pages";

export const Route = createFileRoute("/$organizationSlug/_app/performance/frontend/transaction")({
  ...buildTransactionRoute("browser"),
  errorComponent: ({ error }) => <TransactionPageFallback error={error} platform="browser" />,
  pendingComponent: PerformancePagePending,
  component: () => <TransactionPage platform="browser" />,
});
