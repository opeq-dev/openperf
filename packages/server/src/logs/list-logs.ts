import type { LogEvent } from "../otlp";
import { type CursorPage, fetchCursorPage, type TelemetryContext } from "../platform/clickhouse";
import { buildLogFilters } from "./build-log-filters";
import { LOG_COLUMNS } from "./constants";
import { toLogEvent } from "./to-log-event";
import type { LogFilter } from "./types";

interface ListLogsParams {
  context: TelemetryContext;
  cursor?: string | undefined;
  filter: LogFilter;
  limit: number;
  projectIds: readonly string[];
}

export const listLogs = ({
  context,
  projectIds,
  filter,
  cursor,
  limit,
}: ListLogsParams): Promise<CursorPage<LogEvent>> =>
  fetchCursorPage({
    read: context.cache.createReader({
      projectIds,
      window: context.cache.resolveWindow({ from: filter.from, to: filter.to, mode: "list" }),
    }),
    projectIds,
    predicates: [buildLogFilters(filter)],
    cursor: cursor ?? null,
    table: "logs",
    columns: LOG_COLUMNS,
    limit,
    mapper: toLogEvent,
  });
