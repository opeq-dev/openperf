import type { ClickhouseConnection } from "../../platform/clickhouse";
import { AUDIT_EVENTS_TABLE } from "../constants";

interface InsertTestAuditEventParams {
  action?: string;
  actorId?: string;
  clickhouse: Pick<ClickhouseConnection, "insert">;
  id: string;
  occurredAt?: string;
  organizationId: string;
  source?: string;
}

export const insertTestAuditEvent = (params: InsertTestAuditEventParams) =>
  params.clickhouse.insert({
    table: AUDIT_EVENTS_TABLE,
    columns: [
      "organization_id",
      "occurred_at",
      "id",
      "actor_type",
      "actor_id",
      "source",
      "action",
      "outcome",
    ],
    values: [
      {
        organization_id: params.organizationId,
        occurred_at: params.occurredAt ?? new Date().toISOString(),
        id: params.id,
        actor_type: "user",
        actor_id: params.actorId ?? "user-1",
        source: params.source ?? "web",
        action: params.action ?? "project.updated",
        outcome: "success",
      },
    ],
  });
