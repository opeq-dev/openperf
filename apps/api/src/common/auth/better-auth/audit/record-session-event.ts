import type { AuditAction } from "@openperf/shared";
import { getSessionFromCtx } from "better-auth/api";

import { readAuthBody } from "./read-auth-body";
import { recordUserEvent } from "./record-user-event";
import type { AuthAuditParams } from "./types";

const sessionActions: Partial<Record<string, AuditAction>> = {
  "/organization/leave": "member.removed",
  "/passkey/delete-passkey": "auth.passkey_removed",
  "/passkey/verify-registration": "auth.passkey_added",
  "/revoke-other-sessions": "auth.session_revoked",
  "/revoke-session": "auth.session_revoked",
  "/revoke-sessions": "auth.session_revoked",
  "/sign-out": "auth.signed_out",
};

interface RecordSessionEventParams extends AuthAuditParams {}

export const recordSessionEvent = async (params: RecordSessionEventParams) => {
  const action = sessionActions[params.context.path];
  const session = action ? await getSessionFromCtx(params.context) : null;

  if (!action || !session) {
    return;
  }

  const leaving = action === "member.removed";
  const organizationId = leaving ? readAuthBody(params.context.body).organizationId : undefined;

  if (leaving && !organizationId) {
    return;
  }

  await recordUserEvent({
    ...params,
    user: session.user,
    organizationId,
    event: {
      action,
      target: leaving
        ? { type: "user", id: session.user.id, label: session.user.name || session.user.email }
        : null,
    },
  });
};
