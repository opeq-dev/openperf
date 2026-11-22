import type { PerformanceQueriesData, TransactionDetail } from "@/libs/api";

interface ToTransactionCallsQueryParams {
  detail: Pick<TransactionDetail, "op" | "platform" | "transaction">;
  scope: Pick<
    NonNullable<PerformanceQueriesData["query"]>,
    "environment" | "from" | "projectIds" | "to"
  >;
}

export const toTransactionCallsQuery = ({
  detail,
  scope,
}: ToTransactionCallsQueryParams): NonNullable<PerformanceQueriesData["query"]> => ({
  from: scope.from,
  to: scope.to,
  projectIds: scope.projectIds,
  environment: scope.environment,
  transaction: detail.transaction,
  transactionOp: detail.op,
  transactionPlatform: detail.platform,
  limit: 10,
});
