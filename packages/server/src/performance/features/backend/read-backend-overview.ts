import { getHealth, healthRules } from "../../libs/metric";
import type { ComparedScope, ReadScope } from "../../types";
import { type DependencyListFilter, readDomainList, readQueryList } from "../dependency";
import type { BackendOverview } from "./backend-overview-schema";
import { COMPARED_ROWS, RANKING_LIMIT } from "./constants";
import { findTransactionChanges } from "./find-transaction-changes";
import { readBackendSummary } from "./read-backend-summary";
import { readServerBreakdown } from "./read-server-breakdown";
import { readTransactions } from "./read-transactions";
import { toShareRows } from "./to-share-rows";

const toRanking = (scope: ReadScope, limit: number) => {
  return {
    read: scope.read,
    projectIds: scope.projectIds,
    windowMinutes: scope.windowMinutes,
    query: {
      sort: "timeSpent",
      order: "desc",
      limit,
      offset: 0,
      environment: scope.environment,
    } satisfies DependencyListFilter,
  };
};

export const readBackendOverview = async (scope: ComparedScope): Promise<BackendOverview> => {
  const [
    summary,
    transactions,
    previousTransactions,
    breakdown,
    previousBreakdown,
    queries,
    previousQueries,
    domains,
  ] = await Promise.all([
    readBackendSummary(scope),
    readTransactions(scope),
    readTransactions(scope.previous),
    readServerBreakdown(scope),
    readServerBreakdown(scope.previous),
    readQueryList(toRanking(scope, RANKING_LIMIT)),
    readQueryList(toRanking(scope.previous, COMPARED_ROWS)),
    readDomainList(toRanking(scope, RANKING_LIMIT)),
  ]);
  const previousAverages = new Map(
    previousQueries.data.map((row) => [`${row.dbSystem}:${row.description}`, row.avg] as const),
  );

  return {
    ...summary,
    changes: findTransactionChanges({
      current: transactions.active,
      previous: previousTransactions.active,
    }),
    breakdown: toShareRows({ current: breakdown, previous: previousBreakdown }),
    timeShare: transactions.timeShare,
    queries: queries.data.map((row) => {
      const previousAvg = previousAverages.get(`${row.dbSystem}:${row.description}`) ?? null;

      return Object.assign(row, {
        previousAvg,
        health: getHealth({ rule: healthRules.latency, value: row.avg, previous: previousAvg }),
      });
    }),
    domains: domains.data,
  };
};
