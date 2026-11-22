import {
  buildProjectFilter,
  buildTimeBetween,
  joinPredicates,
  readCount,
  readText,
  type TelemetryContext,
} from "../../../platform/clickhouse";
import { ERROR_COLUMNS } from "../../constants";
import type { ErrorOccurrenceNavigation } from "./error-occurrence-navigation-schema";
import { toErrorOccurrence } from "./to-error-occurrence";

interface ReadErrorOccurrenceParams {
  bucketFrom?: string | undefined;
  bucketTo?: string | undefined;
  context: TelemetryContext;
  eventId?: string | undefined;
  fingerprint: string;
  from: string;
  projectId: string;
  to: string;
}

const NEWER = "(timestamp, id) > (fromUnixTimestamp64Micro({anchorUs:Int64}), {anchorId:String})";

const OLDER = "(timestamp, id) < (fromUnixTimestamp64Micro({anchorUs:Int64}), {anchorId:String})";

export const readErrorOccurrence = async ({
  context,
  projectId,
  fingerprint,
  from,
  to,
  eventId,
  bucketFrom,
  bucketTo,
}: ReadErrorOccurrenceParams): Promise<ErrorOccurrenceNavigation> => {
  const window = context.cache.resolveWindow({ from, to, mode: "list" });
  const group = joinPredicates([
    buildProjectFilter([projectId]),
    { sql: "fingerprint = {fingerprint:String}", parameters: { fingerprint } },
  ]);
  const anchorFilter = joinPredicates([
    group,
    eventId ? { sql: "id = {eventId:String}", parameters: { eventId } } : null,
    bucketFrom
      ? {
          sql: "timestamp >= parseDateTime64BestEffort({bucketFrom:String}, 6, 'UTC')",
          parameters: { bucketFrom },
        }
      : null,
    bucketTo
      ? {
          sql: "timestamp < parseDateTime64BestEffort({bucketTo:String}, 6, 'UTC')",
          parameters: { bucketTo },
        }
      : null,
  ]);
  const anchorSql = (bounded: boolean) =>
    `SELECT ${ERROR_COLUMNS}, toUnixTimestamp64Micro(timestamp) AS anchor_us
     FROM error_events
     WHERE ${anchorFilter.sql}${bounded ? ` AND ${buildTimeBetween("timestamp").sql}` : ""}
     ORDER BY timestamp DESC, id DESC
     LIMIT 1`;

  const [inWindow] = await context.cache.read({
    sql: anchorSql(true),
    parameters: anchorFilter.parameters,
    projectIds: [projectId],
    window,
  });
  const [linked] =
    inWindow || !eventId
      ? []
      : await context.clickhouse.read(anchorSql(false), anchorFilter.parameters);
  const anchor = inWindow ?? linked;

  if (!anchor) {
    return { occurrence: null, newerId: null, olderId: null, position: 0, total: 0 };
  }

  const [neighbours] = await context.cache.read({
    sql: `SELECT count() AS total,
       countIf(${NEWER}) AS newer_count,
       argMinIf(id, (timestamp, id), ${NEWER}) AS newer_id,
       countIf(${OLDER}) AS older_count,
       argMaxIf(id, (timestamp, id), ${OLDER}) AS older_id
     FROM error_events
     WHERE ${group.sql} AND ${buildTimeBetween("timestamp").sql}`,
    parameters: {
      ...group.parameters,
      anchorUs: readText(anchor.anchor_us),
      anchorId: readText(anchor.id),
    },
    projectIds: [projectId],
    window,
  });

  const newerCount = readCount(neighbours?.newer_count);

  return {
    occurrence: toErrorOccurrence(anchor),
    newerId: newerCount > 0 ? readText(neighbours?.newer_id) : null,
    olderId: readCount(neighbours?.older_count) > 0 ? readText(neighbours?.older_id) : null,
    position: newerCount + 1,
    total: readCount(neighbours?.total),
  };
};
