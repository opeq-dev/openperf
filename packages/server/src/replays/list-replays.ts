import {
  buildProjectFilter,
  type CursorPage,
  decodeCursor,
  encodeCursor,
  joinPredicates,
  readText,
  type TelemetryContext,
} from "../platform/clickhouse";
import { REPLAY_FIELD_COLUMNS } from "./constants";
import { getReplayRetentionStart } from "./get-replay-retention-start";
import type { ReplaySummary } from "./replay-summary-schema";
import { toReplaySummary } from "./to-replay-summary";
import type { ReplayFilter } from "./types";

interface ListReplaysParams {
  context: TelemetryContext;
  cursor?: string | undefined;
  filter: ReplayFilter;
  limit: number;
  nowMs: number;
  projectIds: readonly string[];
}

export const listReplays = async ({
  context,
  cursor,
  filter,
  limit,
  nowMs,
  projectIds,
}: ListReplaysParams): Promise<CursorPage<ReplaySummary>> => {
  if (projectIds.length === 0) {
    return { data: [], nextCursor: null };
  }

  const retainedFrom = getReplayRetentionStart(nowMs);
  const window = context.cache.resolveWindow({
    from: Date.parse(filter.from) < Date.parse(retainedFrom) ? retainedFrom : filter.from,
    to: filter.to,
    mode: "list",
  });
  const after = cursor ? decodeCursor(cursor) : null;
  const scope = buildProjectFilter(projectIds);
  const where = joinPredicates([
    {
      sql: `started_at >= parseDateTime64BestEffort({from:String}, 3, 'UTC')
        AND started_at < parseDateTime64BestEffort({to:String}, 3, 'UTC')`,
      parameters: {},
    },
    filter.outcomes?.length === 1
      ? {
          sql: filter.outcomes[0] === "errors" ? "error_count > 0" : "error_count = 0",
          parameters: {},
        }
      : null,
    filter.environments?.length
      ? {
          sql: "environment IN {environments:Array(String)}",
          parameters: { environments: filter.environments },
        }
      : null,
    filter.query
      ? {
          sql: `(positionCaseInsensitiveUTF8(url, {query:String}) > 0
            OR positionCaseInsensitiveUTF8(user_name, {query:String}) > 0
            OR positionCaseInsensitiveUTF8(user_email, {query:String}) > 0
            OR positionCaseInsensitiveUTF8(user_id, {query:String}) > 0
            OR positionCaseInsensitiveUTF8(version, {query:String}) > 0)`,
          parameters: { query: filter.query },
        }
      : null,
    after
      ? {
          sql: "(started_at, session_id) < (fromUnixTimestamp64Micro({cursorUs:Int64}, 'UTC'), {cursorSession:String})",
          parameters: { cursorUs: after.us.toString(), cursorSession: after.id },
        }
      : null,
  ]);

  const rows = await context.cache.createReader({ projectIds, window })(
    `WITH grouped AS (
       SELECT project_id, session_id,
         min(first_start) AS started_at,
         max(last_end) AS ended_at,
         sum(segments) AS segment_count,
         sum(clicks) AS click_count,
         sum(errors) AS error_count,
         sum(active_ms) AS active_time_ms,
         argMinMerge(entry) AS entry_fields,
         argMaxMerge(user) AS user_fields
       FROM replays_daily
       WHERE ${scope.sql}
         AND day BETWEEN toDate(parseDateTime64BestEffort({from:String}, 3, 'UTC')) - 1
                     AND toDate(parseDateTime64BestEffort({to:String}, 3, 'UTC'))
       GROUP BY project_id, session_id
     ),
     described AS (
       SELECT project_id, session_id, started_at, ended_at, segment_count, click_count,
         error_count, active_time_ms, ${REPLAY_FIELD_COLUMNS}
       FROM grouped
     )
     SELECT *, toUnixTimestamp64Micro(started_at) AS cursor_us
     FROM described
     WHERE ${where.sql}
     ORDER BY started_at DESC, session_id DESC
     LIMIT {limit:UInt64}`,
    { ...scope.parameters, ...where.parameters, limit: limit + 1 },
  );
  const page = rows.slice(0, limit);
  const oldest = page.at(-1);

  return {
    data: page.map((row) => toReplaySummary(row)),
    nextCursor:
      oldest && rows.length > limit
        ? encodeCursor({ us: BigInt(readText(oldest.cursor_us)), id: readText(oldest.session_id) })
        : null,
  };
};
