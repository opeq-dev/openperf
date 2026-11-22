import { type ClickhouseConnection, insertWithRetry } from "../platform/clickhouse";
import { AUDIT_EVENTS_TABLE, AUDIT_INSERT_RETRY, AUDIT_INSERT_TIMEOUT_MS } from "./constants";
import type { toAuditRow } from "./to-audit-row";

interface WriteAuditEventsParams {
  clickhouse: Pick<ClickhouseConnection, "insert">;
  rows: readonly ReturnType<typeof toAuditRow>[];
}

export const writeAuditEvents = async ({ clickhouse, rows }: WriteAuditEventsParams) => {
  const [first] = rows;

  if (first) {
    await insertWithRetry({
      connection: clickhouse,
      batch: { table: AUDIT_EVENTS_TABLE, columns: Object.keys(first), rows },
      policy: AUDIT_INSERT_RETRY,
      signal: AbortSignal.timeout(AUDIT_INSERT_TIMEOUT_MS),
    });
  }
};
