import { readCount, readOptionalNumber, readText, type Row } from "../../../platform/clickhouse";
import type { ReadScope } from "../../types";
import type { TransactionListItem } from "../transaction";
import {
  buildTransactionSource,
  rollupSummaryAggregates,
  toTransactionSummary,
} from "../transaction";
import { buildServerScope } from "./build-server-scope";
import { COMPARED_ROWS, RANKING_LIMIT } from "./constants";

export const readTransactions = async (scope: ReadScope) => {
  const source = buildTransactionSource(buildServerScope(scope), [
    "transaction",
    "op",
    "project_id",
    "platform",
    "service_name",
    "last_seen",
    "duration_sum",
  ]);
  const toItem = (row: Row): TransactionListItem => ({
    ...toTransactionSummary(row, scope.windowMinutes),
    projectId: readText(row.project_id),
  });

  const rows = await scope.read(
    `SELECT *
     FROM (
       SELECT transaction, op, project_id, any(platform) AS platform,
         any(service_name) AS service_name, max(last_seen) AS last_seen,
         ${rollupSummaryAggregates},
         sum(duration_sum) / sum(sum(duration_sum)) OVER () AS time_share,
         row_number() OVER (
           ORDER BY total DESC, transaction ASC, op ASC, project_id ASC
         ) AS count_rank,
         row_number() OVER (
           ORDER BY sum(duration_sum) DESC, transaction ASC, op ASC, project_id ASC
         ) AS time_rank
       FROM (${source.sql})
       GROUP BY transaction, op, project_id
     )
     WHERE count_rank <= {comparedRows:UInt64} OR time_rank <= {rankingLimit:UInt64}
     ORDER BY count_rank ASC`,
    { ...source.parameters, comparedRows: COMPARED_ROWS, rankingLimit: RANKING_LIMIT },
  );

  return {
    active: rows
      .filter((row) => readCount(row.count_rank) <= COMPARED_ROWS)
      .map((row) => toItem(row)),
    timeShare: rows
      .filter((row) => readCount(row.time_rank) <= RANKING_LIMIT)
      .toSorted((left, right) => readCount(left.time_rank) - readCount(right.time_rank))
      .map((row) =>
        Object.assign(toItem(row), { timeShare: readOptionalNumber(row.time_share) ?? 0 }),
      ),
  };
};
