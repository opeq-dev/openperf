import type { QueryParameters } from "../../clickhouse-connection";
import { buildDayBetween } from "./build-day-between";
import { buildProjectFilter } from "./build-project-filter";

export const buildRollupValues = (
  projectIds: readonly string[],
): { parameters: QueryParameters; sql: string } => {
  const scope = buildProjectFilter(projectIds);

  return {
    sql: `SELECT DISTINCT environment AS value FROM environments_daily
     WHERE ${scope.sql}
       AND ${buildDayBetween().sql}
       AND environment != ''
     ORDER BY value`,
    parameters: scope.parameters,
  };
};
