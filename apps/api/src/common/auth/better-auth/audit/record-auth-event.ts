import { type AuditClient, type AuditEventInput, recordAuditEvents } from "@openperf/server/audit";
import type { ClickhouseConnection } from "@openperf/server/clickhouse";

import { CLIENT_IP_HEADER, REQUEST_ID_HEADER } from "../../constants";

interface RecordAuthEventParams {
  clickhouse: Pick<ClickhouseConnection, "insert">;
  event: AuditEventInput;
  headers: Headers | undefined;
  oauthClient?: AuditClient | null;
  organizationIds: readonly string[];
  user: { email: string; id: string; name: string };
}

export const recordAuthEvent = async ({
  clickhouse,
  event,
  headers,
  oauthClient = null,
  organizationIds,
  user,
}: RecordAuthEventParams) => {
  await Promise.all(
    organizationIds.map((organizationId) =>
      recordAuditEvents({
        clickhouse,
        confirm: true,
        events: [event],
        context: {
          organizationId,
          actor: { type: "user", id: user.id, label: user.name || user.email },
          oauthClient,
          source: "web",
          ip: headers?.get(CLIENT_IP_HEADER) ?? null,
          userAgent: headers?.get("user-agent") ?? null,
          requestId: headers?.get(REQUEST_ID_HEADER) ?? null,
        },
      }),
    ),
  );
};
