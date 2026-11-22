import {
  HOUR_SECONDS,
  type QueryParameters,
  type TelemetryContext,
} from "../../../platform/clickhouse";

interface ReadRecentRowsParams {
  context: TelemetryContext;
  parameters: QueryParameters;
  projectIds: readonly string[];
  sql: string;
}

export const readRecentRows = ({ context, sql, parameters, projectIds }: ReadRecentRowsParams) => {
  const to = Date.now();

  return context.cache.read({
    sql,
    parameters,
    projectIds,
    window: context.cache.resolveWindow({
      from: new Date(to - HOUR_SECONDS * 1000).toISOString(),
      to: new Date(to).toISOString(),
      mode: "list",
    }),
  });
};
