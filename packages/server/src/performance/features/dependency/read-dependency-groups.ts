import {
  buildOrderBy,
  type Predicate,
  readCount,
  type ReadRows,
  type Row,
} from "../../../platform/clickhouse";
import { buildDependencySource } from "./build-dependency-source";
import {
  dependencyAggregates,
  dependencyColumns,
  dependencySortColumns,
  timeSpentShare,
} from "./constants";
import type { DependencyListFilter } from "./types";

interface ReadDependencyGroupsParams<Group> {
  aggregates: string;
  category: "db" | "http";
  columns: readonly string[];
  groupBy: readonly [string, ...string[]];
  predicates: readonly (null | Predicate)[];
  projectIds: readonly string[];
  query: DependencyListFilter;
  read: ReadRows;
  toGroup: (row: Row) => Group;
}

export const readDependencyGroups = async <Group>(params: ReadDependencyGroupsParams<Group>) => {
  const source = buildDependencySource({
    projectIds: params.projectIds,
    category: params.category,
    environment: params.query.environment,
    transaction: params.query.transaction
      ? {
          name: params.query.transaction,
          op: params.query.transactionOp,
          platform: params.query.transactionPlatform,
        }
      : undefined,
    predicates: params.predicates,
    columns: [...params.groupBy, ...dependencyColumns, ...params.columns],
  });
  const groupBy = params.groupBy.join(", ");

  const rows = await params.read(
    `SELECT ${groupBy}, ${dependencyAggregates}${params.aggregates}, ${timeSpentShare},
            count(*) OVER () AS total_groups
     FROM (${source.sql})
     GROUP BY ${groupBy}
     ORDER BY ${buildOrderBy({ column: dependencySortColumns[params.query.sort], order: params.query.order })},
       ${params.groupBy[0]} ASC
     LIMIT {limit:UInt64} OFFSET {offset:UInt64}`,
    { ...source.parameters, limit: params.query.limit, offset: params.query.offset },
  );

  return {
    data: rows.map((row) => params.toGroup(row)),
    total: readCount(rows[0]?.total_groups),
  };
};
