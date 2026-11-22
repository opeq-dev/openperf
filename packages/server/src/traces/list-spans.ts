import { type QueryWindow, readTraceRows, type TelemetryContext } from "../platform/clickhouse";
import { SPAN_COLUMNS } from "./constants";
import { toSpan } from "./to-span";

interface ListSpansParams {
  context: TelemetryContext;
  limit: number;
  projectIds: readonly string[];
  range: QueryWindow;
  traceId: string;
}

export const listSpans = async (params: ListSpansParams) => {
  const { rows, ...stats } = await readTraceRows({
    ...params,
    clickhouse: params.context.clickhouse,
    table: "spans",
    columns: SPAN_COLUMNS,
    start: "start_time",
    end: "end_time",
    order: "start_time ASC, duration_ns DESC",
  });

  return { spans: rows.map((row) => toSpan(row)), ...stats };
};
