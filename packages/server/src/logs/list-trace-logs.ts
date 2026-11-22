import {
  type QueryWindow,
  readTextList,
  readTraceRows,
  type TelemetryContext,
} from "../platform/clickhouse";
import { LOG_COLUMNS } from "./constants";
import { toLogEvent } from "./to-log-event";

interface ListTraceLogsParams {
  context: TelemetryContext;
  limit: number;
  projectIds: readonly string[];
  range: QueryWindow;
  traceId: string;
}

export const listTraceLogs = async (params: ListTraceLogsParams) => {
  const { rows, ...stats } = await readTraceRows({
    ...params,
    clickhouse: params.context.clickhouse,
    table: "logs",
    columns: `${LOG_COLUMNS}, groupUniqArray(project_id) OVER () AS trace_project_ids`,
    start: "timestamp",
    end: "timestamp",
    order: "timestamp ASC, id ASC",
  });

  return {
    logs: rows.map((row) => toLogEvent(row)),
    ...stats,
    projectIds: readTextList(rows[0]?.trace_project_ids),
  };
};
