import {
  buildInFilter,
  joinPredicates,
  type QueryParameters,
  type Row,
} from "../platform/clickhouse";
import { AUDIT_COLUMNS } from "./audit-columns";
import type { AuditEvent } from "./audit-event-schema";
import { AUDIT_EVENTS_TABLE, AUDIT_RETENTION_FILTER } from "./constants";
import { decodeAuditCursor } from "./decode-audit-cursor";
import { encodeAuditCursor } from "./encode-audit-cursor";
import { toAuditEvent } from "./to-audit-event";
import type { AuditFilter } from "./types";

interface ListAuditEventsParams {
  clickhouse: { read: (sql: string, parameters?: QueryParameters) => Promise<Row[]> };
  cursor?: string | undefined;
  filter: AuditFilter;
  limit: number;
  organizationId: string;
}

export const listAuditEvents = async ({
  clickhouse,
  cursor,
  filter,
  limit,
  organizationId,
}: ListAuditEventsParams): Promise<{ data: AuditEvent[]; nextCursor: null | string }> => {
  const after = cursor ? decodeAuditCursor(cursor) : null;
  const where = joinPredicates([
    { sql: "organization_id = {organizationId:String}", parameters: { organizationId } },
    { sql: AUDIT_RETENTION_FILTER, parameters: {} },
    filter.from
      ? {
          sql: "occurred_at >= parseDateTime64BestEffort({from:String}, 3, 'UTC')",
          parameters: { from: filter.from },
        }
      : null,
    filter.to
      ? {
          sql: "occurred_at <= parseDateTime64BestEffort({to:String}, 3, 'UTC')",
          parameters: { to: filter.to },
        }
      : null,
    filter.actorId
      ? { sql: "actor_id = {actorId:String}", parameters: { actorId: filter.actorId } }
      : null,
    buildInFilter({ column: "action", values: filter.actions }),
    buildInFilter({ column: "source", values: filter.sources }),
    after
      ? {
          sql: `(occurred_at < fromUnixTimestamp64Milli({cursorMs:Int64})
            OR (occurred_at = fromUnixTimestamp64Milli({cursorMs:Int64}) AND id < {cursorId:String}))`,
          parameters: { cursorMs: after.ms, cursorId: after.id },
        }
      : null,
  ]);

  const rows = await clickhouse.read(
    `SELECT ${AUDIT_COLUMNS}
     FROM ${AUDIT_EVENTS_TABLE}
     WHERE ${where.sql}
     ORDER BY occurred_at DESC, id DESC
     LIMIT {limit:UInt32}`,
    { ...where.parameters, limit: limit + 1 },
  );

  const data = rows.slice(0, limit).map((row) => toAuditEvent(row));
  const last = data.at(-1);

  return {
    data,
    nextCursor:
      rows.length > limit && last
        ? encodeAuditCursor({ ms: Date.parse(last.occurredAt), id: last.id })
        : null,
  };
};
