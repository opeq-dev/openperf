import { z } from "zod";

import type { Row } from "../platform/clickhouse";
import type { AuditEvent } from "./audit-event-schema";
import { auditRowSchema } from "./audit-row-schema";

export const toAuditEvent = (value: Row): AuditEvent => {
  const row = auditRowSchema.parse(value);

  return {
    id: row.id,
    occurredAt: row.occurred_at,
    action: row.action,
    source: row.source,
    outcome: row.outcome,
    errorCode: row.error_code || null,
    actor: { type: row.actor_type, id: row.actor_id, label: row.actor_label },
    oauthClient: row.oauth_client_id
      ? { id: row.oauth_client_id, name: row.oauth_client_name }
      : null,
    target: row.target_id
      ? { type: row.target_type, id: row.target_id, label: row.target_label }
      : null,
    projectId: row.project_id || null,
    durationMs: row.duration_ms,
    ip: row.ip || null,
    userAgent: row.user_agent || null,
    requestId: row.request_id || null,
    details: z.record(z.string(), z.unknown()).parse(JSON.parse(row.details)),
  };
};
