import {
  buildProjectFilter,
  buildSessionTraceFilter,
  buildTimeBetween,
  type QueryWindow,
  type TelemetryContext,
} from "../platform/clickhouse";
import { LOG_COLUMNS } from "./constants";
import { toLogEvent } from "./to-log-event";

interface ListSessionLogsParams {
  context: TelemetryContext;
  limit: number;
  projectIds: readonly string[];
  range: QueryWindow;
  sessionId: string;
}

export const listSessionLogs = async ({
  context,
  limit,
  projectIds,
  range,
  sessionId,
}: ListSessionLogsParams) => {
  const scope = buildProjectFilter(projectIds);
  const traces = buildSessionTraceFilter({ projectIds, sessionId });
  const rows = await context.clickhouse.read(
    `SELECT ${LOG_COLUMNS}
     FROM logs
     WHERE ${scope.sql} AND ${buildTimeBetween("timestamp").sql} AND ${traces.sql}
     ORDER BY timestamp ASC, id ASC
     LIMIT {limit:UInt32}`,
    { ...scope.parameters, ...range, ...traces.parameters, limit },
  );

  return rows.map((row) => toLogEvent(row));
};
