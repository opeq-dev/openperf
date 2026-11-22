import type { AuditEventInput } from "@openperf/server/audit";

import { findOrganizationIds } from "./find-organization-ids";
import { recordAuthEvent } from "./record-auth-event";
import type { AuthAuditParams, AuthUser } from "./types";

interface RecordUserEventParams extends AuthAuditParams {
  event: AuditEventInput;
  organizationId?: string | undefined;
  user: AuthUser;
}

export const recordUserEvent = async ({
  clickhouse,
  context,
  database,
  event,
  organizationId,
  user,
}: RecordUserEventParams) =>
  recordAuthEvent({
    clickhouse,
    event,
    headers: context.headers,
    organizationIds: organizationId
      ? [organizationId]
      : await findOrganizationIds({ database, userId: user.id }),
    user,
  });
