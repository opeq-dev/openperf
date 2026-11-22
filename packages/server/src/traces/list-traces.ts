import {
  buildProjectFilter,
  type CursorPage,
  decodeCursor,
  encodeCursor,
  joinPredicates,
  readIsoTime,
  type ReadRows,
  readText,
  type Row,
  type TelemetryContext,
} from "../platform/clickhouse";
import { buildTraceFilters } from "./build-trace-filters";
import { toTraceSummary } from "./to-trace-summary";
import type { TraceSummary } from "./trace-summary-schema";
import type { TraceFilter } from "./types";

interface ListTracesParams {
  context: TelemetryContext;
  cursor?: string | undefined;
  filter: TraceFilter;
  limit: number;
  projectIds: readonly string[];
}

interface ReadTraceKeysParams {
  after: null | TraceCursor;
  filters: ReturnType<typeof buildTraceFilters>;
  limit: number;
  newestMs: number;
  oldestMs: number;
  read: ReadRows;
}

interface TraceCursor {
  cursorProject: string;
  cursorTrace: string;
  cursorUs: string;
}

const DAY_MS = 86_400_000;

const STEP_DAYS = [1, 7, Number.POSITIVE_INFINITY];

const toDay = (ms: number) => new Date(Math.floor(ms / DAY_MS) * DAY_MS).toISOString().slice(0, 10);

const readTraceKeys = async ({
  read,
  filters,
  after,
  limit,
  newestMs,
  oldestMs,
}: ReadTraceKeysParams) => {
  const oldestDay = Math.floor(oldestMs / DAY_MS) * DAY_MS;
  const keys: Row[] = [];
  let stepTo = Math.floor(newestMs / DAY_MS) * DAY_MS;

  for (const days of STEP_DAYS) {
    if (keys.length > limit || stepTo < oldestDay) {
      break;
    }

    const stepFrom = Math.max(oldestDay, stepTo - (days - 1) * DAY_MS);
    const where = joinPredicates([
      filters.rows,
      {
        sql: "day BETWEEN toDate({stepFrom:String}) - 1 AND toDate({stepTo:String}) + 1",
        parameters: { stepFrom: toDay(stepFrom), stepTo: toDay(stepTo) },
      },
    ]);
    const having = joinPredicates([
      filters.traces,
      { sql: "first_start >= toDateTime64({stepFrom:String}, 6, 'UTC')", parameters: {} },
      {
        sql: "first_start < toDateTime64({stepTo:String}, 6, 'UTC') + toIntervalDay(1)",
        parameters: {},
      },
      after
        ? {
            sql: "(first_start, trace_id, project_id) < (fromUnixTimestamp64Micro({cursorUs:Int64}), {cursorTrace:String}, {cursorProject:String})",
            parameters: { ...after },
          }
        : null,
    ]);

    keys.push(
      ...(await read(
        `SELECT project_id, trace_id, ${filters.columns.join(", ")},
           toUnixTimestamp64Micro(first_start) AS cursor_us
         FROM traces_daily
         WHERE ${where.sql}
         GROUP BY project_id, trace_id
         HAVING ${having.sql}
         ORDER BY first_start DESC, trace_id DESC, project_id DESC
         LIMIT {limit:UInt64}`,
        { ...where.parameters, ...having.parameters, limit: limit + 1 - keys.length },
      )),
    );
    stepTo = stepFrom - DAY_MS;
  }

  return keys;
};

const readTraceCursor = (cursor: string): TraceCursor => {
  const { us, id } = decodeCursor(cursor);
  const [cursorProject = "", cursorTrace = ""] = id.split(":");
  return { cursorUs: us.toString(), cursorProject, cursorTrace };
};

export const listTraces = async ({
  context,
  projectIds,
  filter,
  limit,
  cursor,
}: ListTracesParams): Promise<CursorPage<TraceSummary>> => {
  if (projectIds.length === 0) {
    return { data: [], nextCursor: null };
  }

  const window = context.cache.resolveWindow({ from: filter.from, to: filter.to, mode: "list" });
  const read = context.cache.createReader({ projectIds, window });
  const after = cursor ? readTraceCursor(cursor) : null;
  const keys = await readTraceKeys({
    read,
    filters: buildTraceFilters({ projectIds, filter }),
    after,
    limit,
    newestMs: Math.min(
      Date.parse(window.to),
      after ? Number(BigInt(after.cursorUs) / 1000n) : Number.POSITIVE_INFINITY,
    ),
    oldestMs: Date.parse(window.from),
  });
  const page = keys.slice(0, limit);
  const oldest = page.at(-1);

  if (!oldest) {
    return { data: [], nextCursor: null };
  }

  const scope = buildProjectFilter(projectIds);

  const rows = await read(
    `WITH grouped AS (
       SELECT project_id, trace_id,
         min(first_start) AS first_start,
         max(last_end) AS last_end,
         sum(span_count) AS span_count,
         sum(error_count) AS error_count,
         argMinMerge(first) AS first_fields,
         if(max(has_root) = 1, max(root), first_fields) AS root_fields,
         groupUniqArrayArray(services) AS services
       FROM traces_daily
       WHERE ${scope.sql}
         AND day BETWEEN toDate(parseDateTime64BestEffort({oldest:String}, 6, 'UTC'))
                     AND toDate(parseDateTime64BestEffort({to:String}, 6, 'UTC'))
         AND (project_id, trace_id) IN arrayZip({pageProjects:Array(String)}, {pageTraces:Array(String)})
       GROUP BY project_id, trace_id
     )
     SELECT project_id, trace_id,
       tupleElement(root_fields, 'transaction') AS root_transaction,
       tupleElement(root_fields, 'name') AS root_name,
       if(root_transaction = '', root_name, root_transaction) AS transaction,
       tupleElement(root_fields, 'op') AS root_op,
       tupleElement(root_fields, 'service_name') AS root_service,
       tupleElement(first_fields, 'environment') AS environment,
       tupleElement(first_fields, 'platform') AS platform,
       if(error_count > 0, 'error', tupleElement(root_fields, 'status')) AS status,
       first_start AS start_time,
       toUnixTimestamp64Micro(last_end) - toUnixTimestamp64Micro(first_start) AS duration_us,
       span_count, error_count, services
     FROM grouped
     ORDER BY first_start DESC, trace_id DESC, project_id DESC`,
    {
      ...scope.parameters,
      oldest: readIsoTime(oldest.first_start),
      pageProjects: page.map((row) => readText(row.project_id)),
      pageTraces: page.map((row) => readText(row.trace_id)),
    },
  );

  return {
    data: rows.map((row) => toTraceSummary(row)),
    nextCursor:
      keys.length > limit
        ? encodeCursor({
            us: BigInt(readText(oldest.cursor_us)),
            id: `${readText(oldest.project_id)}:${readText(oldest.trace_id)}`,
          })
        : null,
  };
};
