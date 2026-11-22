import { buildContainsPattern, type ReadRows, readText } from "../../../platform/clickhouse";
import { statusRateColumns, statusRates } from "./constants";
import type { DomainGroup } from "./domain-group-schema";
import { readDependencyGroups } from "./read-dependency-groups";
import { toDependencyStats } from "./to-dependency-stats";
import { toStatusRates } from "./to-status-rates";
import type { DomainListFilter } from "./types";

interface ReadDomainListParams {
  projectIds: readonly string[];
  query: DomainListFilter;
  read: ReadRows;
  windowMinutes: number;
}

export const readDomainList = (params: ReadDomainListParams) => {
  return readDependencyGroups({
    ...params,
    category: "http",
    groupBy: ["server_address"],
    columns: statusRateColumns,
    aggregates: `, ${statusRates}`,
    predicates: [
      { sql: "server_address != ''", parameters: {} },
      params.query.domain
        ? {
            sql: "server_address ILIKE {search:String}",
            parameters: { search: buildContainsPattern(params.query.domain) },
          }
        : null,
    ],
    toGroup: (row): DomainGroup => ({
      serverAddress: readText(row.server_address),
      ...toStatusRates(row),
      ...toDependencyStats(row, params.windowMinutes),
    }),
  });
};
