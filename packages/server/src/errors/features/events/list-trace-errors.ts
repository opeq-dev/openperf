import {
  type QueryWindow,
  readTraceRows,
  type TelemetryContext,
} from "../../../platform/clickhouse";
import { ERROR_SUMMARY_COLUMNS } from "../../constants";
import { toErrorOccurrenceSummary } from "./to-error-occurrence-summary";

interface ListTraceErrorsParams {
  context: TelemetryContext;
  limit: number;
  projectIds: readonly string[];
  range: QueryWindow;
  traceId: string;
}

export const listTraceErrors = async (params: ListTraceErrorsParams) => {
  const { rows, ...stats } = await readTraceRows({
    ...params,
    clickhouse: params.context.clickhouse,
    table: "error_events",
    columns: ERROR_SUMMARY_COLUMNS,
    start: "timestamp",
    end: "timestamp",
    order: "timestamp ASC, id ASC",
  });

  return { errors: rows.map((row) => toErrorOccurrenceSummary(row)), ...stats };
};
