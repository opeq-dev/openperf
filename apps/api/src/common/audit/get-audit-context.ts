import type { AuditContext } from "@openperf/server/audit";

import { type AuthenticatedRequest, getActor } from "../auth";

export const getAuditContext = (request: AuthenticatedRequest): AuditContext => ({
  organizationId: getActor(request).organizationId,
  actor: request.apiToken
    ? { type: "api_token", id: request.apiToken.id, label: request.apiToken.name }
    : {
        type: "user",
        id: request.session?.user?.id ?? "",
        label: request.session?.user?.name ?? request.session?.user?.email ?? "",
      },
  oauthClient: null,
  source: request.apiToken ? "api" : "web",
  ip: request.ip,
  userAgent: request.headers["user-agent"] ?? null,
  requestId: request.id,
});
