import {
  buildRollupSource,
  dependencyHourly,
  NS_PER_MS,
  type Predicate,
  readOptionalNumber,
  type Row,
} from "../../../platform/clickhouse";
import type { PeriodScope } from "../../types";
import { dependencyAggregates, dependencyColumns } from "./constants";
import { readDependencyCallers } from "./read-dependency-callers";
import { readDependencySamples } from "./read-dependency-samples";
import { readDependencySeries } from "./read-dependency-series";
import { toDependencyMetrics } from "./to-dependency-metrics";
import { toDependencyStats } from "./to-dependency-stats";

interface ReadDependencyOverviewParams<TExtras> extends PeriodScope {
  bucketSeconds: number;
  columns: string;
  extraColumns: readonly string[];
  previous: PeriodScope;
  scopes: { all: Predicate; where: Predicate };
  toExtras: (row: Row | undefined) => TExtras;
}

export const readDependencyOverview = async <TExtras>(
  params: ReadDependencyOverviewParams<TExtras>,
) => {
  const summary = buildRollupSource({
    rollup: dependencyHourly,
    where: params.scopes.where,
    columns: [...dependencyColumns, ...params.extraColumns],
  });
  const all = buildRollupSource({
    rollup: dependencyHourly,
    where: params.scopes.all,
    columns: ["duration_sum"],
  });

  const readPrevious = async () => {
    const [rows, previousSeries] = await Promise.all([
      params.previous.read(
        `SELECT ${dependencyAggregates} FROM (${summary.sql})`,
        summary.parameters,
      ),
      readDependencySeries({
        read: params.previous.read,
        where: params.scopes.where,
        bucketSeconds: params.bucketSeconds,
      }),
    ]);

    return {
      from: params.previous.from,
      to: params.previous.to,
      series: previousSeries,
      stats: toDependencyStats(rows[0], params.previous.windowMinutes),
    };
  };

  const [summaryRows, totalRows, series, callers, samples, previous] = await Promise.all([
    params.read(
      `SELECT ${dependencyAggregates}, ${params.columns} FROM (${summary.sql})`,
      summary.parameters,
    ),
    params.read(
      `SELECT sum(duration_sum) / ${NS_PER_MS} AS time_spent_ms FROM (${all.sql})`,
      all.parameters,
    ),
    readDependencySeries({
      read: params.read,
      where: params.scopes.where,
      bucketSeconds: params.bucketSeconds,
    }),
    readDependencyCallers({ read: params.read, where: params.scopes.where }),
    readDependencySamples({ read: params.read, where: params.scopes.where }),
    readPrevious(),
  ]);

  const row = summaryRows[0];
  const totalSpent = readOptionalNumber(totalRows[0]?.time_spent_ms) ?? 0;

  const stats = toDependencyStats(
    row && {
      ...row,
      time_spent_share:
        totalSpent > 0 ? (readOptionalNumber(row.time_spent_ms) ?? 0) / totalSpent : 0,
    },
    params.windowMinutes,
  );

  if (stats.count === 0) {
    return null;
  }

  return {
    summary: stats,
    extras: params.toExtras(row),
    series,
    metrics: toDependencyMetrics({
      current: { from: params.from, to: params.to, series, stats },
      previous,
    }),
    callers,
    samples: samples.samples,
    exampleText: samples.exampleText,
  };
};
