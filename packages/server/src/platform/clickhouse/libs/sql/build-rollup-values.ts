import type { QueryParameters } from "../../clickhouse-connection";
import { buildDayBetween } from "./build-day-between";
import { buildProjectFilter } from "./build-project-filter";

interface BuildRollupValuesParams {
  column: "environment" | "service_name";
  projectIds: readonly string[];
}

export const buildRollupValues = ({
  column,
  projectIds,
}: BuildRollupValuesParams): { parameters: QueryParameters; sql: string } => {
  const scope = buildProjectFilter(projectIds);

  return {
    sql: `SELECT DISTINCT ${column} AS value FROM environments_daily
     WHERE ${scope.sql}
       AND ${buildDayBetween().sql}
       AND ${column} != ''
     ORDER BY value`,
    parameters: scope.parameters,
  };
};
