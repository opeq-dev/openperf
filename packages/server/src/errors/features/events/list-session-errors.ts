import {
  buildProjectFilter,
  buildSessionTraceFilter,
  buildTimeBetween,
  type QueryWindow,
  type TelemetryContext,
} from "../../../platform/clickhouse";
import { ERROR_SUMMARY_COLUMNS } from "../../constants";
import { toErrorOccurrenceSummary } from "./to-error-occurrence-summary";

interface ListSessionErrorsParams {
  context: TelemetryContext;
  limit: number;
  projectIds: readonly string[];
  range: QueryWindow;
  sessionId: string;
}

export const listSessionErrors = async ({
  context,
  limit,
  projectIds,
  range,
  sessionId,
}: ListSessionErrorsParams) => {
  const scope = buildProjectFilter(projectIds);
  const traces = buildSessionTraceFilter({ projectIds, sessionId });
  const rows = await context.clickhouse.read(
    `SELECT ${ERROR_SUMMARY_COLUMNS}
     FROM error_events
     WHERE ${scope.sql} AND ${buildTimeBetween("timestamp").sql}
       AND (session_id = {sessionId:String} OR ${traces.sql})
     ORDER BY timestamp ASC, id ASC
     LIMIT {limit:UInt32}`,
    { ...scope.parameters, ...range, ...traces.parameters, limit },
  );

  return rows.map((row) => toErrorOccurrenceSummary(row));
};
