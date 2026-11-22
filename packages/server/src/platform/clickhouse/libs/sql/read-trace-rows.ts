import type { TelemetryContext } from "../../types";
import type { QueryWindow } from "../read-cache";
import { readCount, readIsoTime } from "../rows";
import { buildProjectFilter } from "./build-project-filter";
import { buildTimeBetween } from "./build-time-between";

interface ReadTraceRowsParams {
  clickhouse: TelemetryContext["clickhouse"];
  columns: string;
  end: string;
  limit: number;
  order: string;
  projectIds: readonly string[];
  range: QueryWindow;
  start: string;
  table: string;
  traceId: string;
}

export const readTraceRows = async (params: ReadTraceRowsParams) => {
  const scope = buildProjectFilter(params.projectIds);
  const rows = await params.clickhouse.read(
    `SELECT ${params.columns},
       count() OVER () AS trace_total,
       min(${params.start}) OVER () AS trace_first,
       max(${params.end}) OVER () AS trace_last
     FROM ${params.table}
     WHERE ${scope.sql} AND ${buildTimeBetween(params.start).sql} AND trace_id = {traceId:String}
     ORDER BY ${params.order}
     LIMIT {limit:UInt32}`,
    { ...scope.parameters, ...params.range, traceId: params.traceId, limit: params.limit },
  );
  const [head] = rows;

  return {
    rows,
    total: readCount(head?.trace_total),
    first: head ? readIsoTime(head.trace_first) : null,
    last: head ? readIsoTime(head.trace_last) : null,
  };
};
