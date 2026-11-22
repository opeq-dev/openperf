import { ulid } from "ulid";

import type { ClickhouseConnection } from "../platform/clickhouse";
import { logger } from "../platform/logging";
import { AUDIT_EVENTS_TABLE } from "./constants";
import { toAuditRow } from "./to-audit-row";
import type { AuditContext, AuditEventInput } from "./types";
import { writeAuditEvents } from "./write-audit-events";

const log = logger.child({ module: "audit" });

interface RecordAuditEventsParams {
  clickhouse: Pick<ClickhouseConnection, "insert">;
  confirm: boolean;
  context: AuditContext;
  events: readonly AuditEventInput[];
  occurredAt?: Date;
}

export const recordAuditEvents = async ({
  clickhouse,
  confirm,
  context,
  events,
  occurredAt = new Date(),
}: RecordAuditEventsParams): Promise<void> => {
  const rows = events.map((event) =>
    toAuditRow({ context, event, id: ulid(occurredAt.getTime()), occurredAt }),
  );
  const [first] = rows;
  const fail = (error: unknown) => {
    log.error(
      { count: rows.length, organizationId: context.organizationId, err: error },
      "Failed to record audit events",
    );
  };

  if (!first) {
    return;
  }

  if (!confirm) {
    void clickhouse
      .insert({
        table: AUDIT_EVENTS_TABLE,
        columns: Object.keys(first),
        values: rows,
        background: true,
      })
      .catch(fail);
    return;
  }

  await writeAuditEvents({ clickhouse, rows }).catch(fail);
};
