import {
  buildContainsPattern,
  buildInFilter,
  buildOrderBy,
  buildProjectFilter,
  joinPredicates,
  type OffsetPage,
  readCount,
  type ReadRows,
  readText,
} from "../../../platform/clickhouse";
import { buildTransactionSource } from "./build-transaction-source";
import { rollupSummaryAggregates } from "./constants";
import { toTransactionSummary } from "./to-transaction-summary";
import type { TransactionListItem } from "./transaction-list-item-schema";
import type { TransactionListFilter, TransactionSort } from "./types";

interface ReadTransactionListParams {
  projectIds: string[];
  query: TransactionListFilter;
  read: ReadRows;
  windowMinutes: number;
}

const sortColumns: Record<TransactionSort, string> = {
  name: "transaction",
  count: "total",
  p50: "p50",
  p95: "p95",
  p99: "p99",
  failureRate: "failure_rate",
  users: "users",
  lastSeen: "last_seen",
};

export const readTransactionList = async ({
  read,
  projectIds,
  query,
  windowMinutes,
}: ReadTransactionListParams): Promise<OffsetPage<TransactionListItem>> => {
  const source = buildTransactionSource(
    joinPredicates([
      buildProjectFilter(projectIds),
      buildInFilter({ column: "environment", values: query.environment }),
      buildInFilter({ column: "platform", values: query.platform }),
      buildInFilter({ column: "op", values: query.op }),
      query.transaction
        ? {
            sql: "transaction ILIKE {search:String}",
            parameters: { search: buildContainsPattern(query.transaction) },
          }
        : null,
    ]),
    ["transaction", "platform", "op", "project_id", "service_name", "last_seen"],
  );

  const rows = await read(
    `SELECT transaction, platform, op, project_id, any(service_name) AS service_name,
       max(last_seen) AS last_seen, ${rollupSummaryAggregates}, count(*) OVER () AS total_groups
     FROM (${source.sql})
     GROUP BY transaction, platform, op, project_id
     ORDER BY ${buildOrderBy({ column: sortColumns[query.sort], order: query.order })},
       transaction ASC, platform ASC, op ASC, project_id ASC
     LIMIT {limit:UInt64} OFFSET {offset:UInt64}`,
    { ...source.parameters, limit: query.limit, offset: query.offset },
  );

  return {
    data: rows.map((row) => ({
      ...toTransactionSummary(row, windowMinutes),
      projectId: readText(row.project_id),
    })),
    total: readCount(rows[0]?.total_groups),
  };
};
