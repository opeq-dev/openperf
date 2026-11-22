import { buildContainsPattern, type ReadRows, readText } from "../../../platform/clickhouse";
import type { QueryGroup } from "./query-group-schema";
import { readDependencyGroups } from "./read-dependency-groups";
import { toDependencyStats } from "./to-dependency-stats";
import type { QueryListFilter } from "./types";

interface ReadQueryListParams {
  projectIds: readonly string[];
  query: QueryListFilter;
  read: ReadRows;
  windowMinutes: number;
}

export const readQueryList = (params: ReadQueryListParams) => {
  return readDependencyGroups({
    ...params,
    category: "db",
    groupBy: ["description", "db_system"],
    columns: [],
    aggregates: "",
    predicates: [
      params.query.statement
        ? {
            sql: "description ILIKE {search:String}",
            parameters: { search: buildContainsPattern(params.query.statement) },
          }
        : null,
    ],
    toGroup: (row): QueryGroup => ({
      description: readText(row.description),
      dbSystem: readText(row.db_system),
      ...toDependencyStats(row, params.windowMinutes),
    }),
  });
};
