import type { z } from "zod";

import type { auditRowSchema } from "./audit-row-schema";
import type { AuditContext, AuditEventInput } from "./types";

interface ToAuditRowParams {
  context: AuditContext;
  event: AuditEventInput;
  id: string;
  occurredAt: Date;
}

export const toAuditRow = ({ context, event, id, occurredAt }: ToAuditRowParams) => {
  return {
    organization_id: context.organizationId,
    occurred_at: occurredAt.toISOString(),
    id,
    project_id: event.projectId ?? "",
    actor_type: context.actor.type,
    actor_id: context.actor.id,
    actor_label: context.actor.label,
    oauth_client_id: context.oauthClient?.id ?? "",
    oauth_client_name: context.oauthClient?.name ?? "",
    source: context.source,
    action: event.action,
    target_type: event.target?.type ?? "",
    target_id: event.target?.id ?? "",
    target_label: event.target?.label ?? "",
    outcome: event.outcome ?? "success",
    error_code: event.errorCode ?? "",
    duration_ms: event.durationMs === undefined ? null : Math.round(event.durationMs),
    ip: context.ip ?? "",
    user_agent: context.userAgent ?? "",
    request_id: context.requestId ?? "",
    details: JSON.stringify(event.details ?? {}),
  } satisfies { organization_id: string } & z.input<typeof auditRowSchema>;
};
