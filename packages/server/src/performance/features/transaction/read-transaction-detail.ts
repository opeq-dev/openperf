import {
  buildGridQuery,
  buildHourRanges,
  buildInFilter,
  buildProjectFilter,
  buildRollupSource,
  buildTimeBetween,
  HOUR_SECONDS,
  joinPredicates,
  type Predicate,
  readCount,
  type ReadRows,
  readSampleHours,
  transactionsHourly,
} from "../../../platform/clickhouse";
import { toTraceSummary } from "../../../traces";
import { SECTION_ROWS } from "../../constants";
import type { PeriodScope } from "../../types";
import { buildTransactionSource } from "./build-transaction-source";
import { durationPercentiles, rollupTransactionAggregates } from "./constants";
import { readTransactionBreakdown } from "./read-transaction-breakdown";
import { readTransactionVitals } from "./read-transaction-vitals";
import { toTransactionMetrics } from "./to-transaction-metrics";
import { toTransactionSummary } from "./to-transaction-summary";
import type { TransactionDetail } from "./transaction-detail-schema";
import type { TransactionDetailFilter } from "./types";

interface ReadSlowestParams {
  read: ReadRows;
  where: Predicate;
}

interface ReadTransactionDetailParams extends PeriodScope {
  bucketSeconds: number;
  previous: PeriodScope;
  projectIds: string[];
  query: TransactionDetailFilter;
}

const readSlowest = async ({ read, where }: ReadSlowestParams) => {
  const hours = await readSampleHours({
    read,
    source: buildRollupSource({
      rollup: transactionsHourly,
      where,
      columns: ["duration_max"],
      bucketSeconds: HOUR_SECONDS,
    }),
    order: "max(duration_max)",
    limit: SECTION_ROWS,
  });

  if (hours.length === 0) {
    return [];
  }

  const ranges = buildHourRanges({ column: "start_time", hours });

  return read(
    `SELECT project_id, trace_id, transaction,
            name AS root_name, op AS root_op, service_name AS root_service,
            environment, platform, start_time,
            duration_ns / 1000 AS duration_us, status, 1 AS span_count,
            CASE WHEN status = 'error' THEN 1 ELSE 0 END AS error_count,
            [service_name] AS services
     FROM spans
     WHERE ${where.sql} AND is_transaction AND ${buildTimeBetween("start_time").sql} AND (${ranges.sql})
     ORDER BY duration_ns DESC
     LIMIT ${SECTION_ROWS}`,
    { ...where.parameters, ...ranges.parameters },
  );
};

export const readTransactionDetail = async ({
  read,
  projectIds,
  query,
  windowMinutes,
  bucketSeconds,
  from,
  to,
  previous,
}: ReadTransactionDetailParams): Promise<null | TransactionDetail> => {
  const transaction = joinPredicates([
    buildProjectFilter(projectIds),
    { sql: "transaction = {transaction:String}", parameters: { transaction: query.name } },
    buildInFilter({ column: "environment", values: query.environment }),
  ]);

  const where = joinPredicates([
    transaction,
    { sql: "platform = {platform:String}", parameters: { platform: query.platform } },
    query.op ? { sql: "op = {op:String}", parameters: { op: query.op } } : null,
  ]);

  const series = buildRollupSource({
    rollup: transactionsHourly,
    where,
    columns: ["total", "failures", "duration_state"],
    bucketSeconds,
  });
  const source = buildTransactionSource(where, ["op", "platform", "service_name", "last_seen"]);

  const readPeriod = async (scope: Pick<PeriodScope, "read">) => {
    const [summaryRows, seriesRows] = await Promise.all([
      scope.read(
        `SELECT {transaction:String} AS transaction, ${rollupTransactionAggregates}
       FROM (${source.sql})`,
        source.parameters,
      ),
      scope.read(
        buildGridQuery({
          sources: {
            stats: `SELECT bucket, sum(total) AS total, sum(failures) AS failures, ${durationPercentiles}
            FROM (${series.sql})
            GROUP BY bucket`,
          },
          columns: [
            "coalesce(stats.total, 0) AS total",
            "coalesce(stats.failures, 0) AS failures",
            "stats.p95",
          ],
        }),
        { ...series.parameters, bucketSeconds },
      ),
    ]);

    return { summaryRow: summaryRows[0], seriesRows };
  };

  const [current, before, breakdownRows, slowestRows, vitals] = await Promise.all([
    readPeriod({ read }),
    readPeriod(previous),
    readTransactionBreakdown({
      read,
      projectIds,
      transaction: query.name,
      platform: query.platform,
      op: query.op,
      environment: query.environment,
      limit: SECTION_ROWS,
    }),
    readSlowest({ read, where }),
    query.platform === "browser" && (query.op === undefined || query.op === "pageload")
      ? readTransactionVitals({ read, where: transaction, bucketSeconds, previous })
      : { vitals: null, vitalSeries: null, pageMetrics: null },
  ]);

  if (!current.summaryRow || readCount(current.summaryRow.total) === 0) {
    return null;
  }

  const summary = toTransactionSummary(current.summaryRow, windowMinutes);

  return {
    transaction: query.name,
    op: summary.op,
    platform: query.platform,
    summary,
    metrics: toTransactionMetrics({
      bucketSeconds,
      current: { ...current, from, to, windowMinutes },
      previous: { ...before, ...previous },
    }),
    breakdown: breakdownRows,
    slowest: slowestRows.map((row) => toTraceSummary(row)),
    ...vitals,
  };
};
