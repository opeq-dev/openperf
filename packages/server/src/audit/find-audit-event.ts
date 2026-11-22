import type { QueryParameters, Row } from "../platform/clickhouse";
import { AUDIT_COLUMNS } from "./audit-columns";
import { AUDIT_EVENTS_TABLE, AUDIT_RETENTION_FILTER } from "./constants";
import { toAuditEvent } from "./to-audit-event";

interface FindAuditEventParams {
  clickhouse: { read: (sql: string, parameters?: QueryParameters) => Promise<Row[]> };
  id: string;
  organizationId: string;
}

export const findAuditEvent = async ({ clickhouse, id, organizationId }: FindAuditEventParams) => {
  const [row] = await clickhouse.read(
    `SELECT ${AUDIT_COLUMNS}
     FROM ${AUDIT_EVENTS_TABLE}
     WHERE organization_id = {organizationId:String}
       AND id = {id:String}
       AND ${AUDIT_RETENTION_FILTER}
     LIMIT 1`,
    { organizationId, id },
  );

  return row ? toAuditEvent(row) : null;
};
