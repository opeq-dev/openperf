import { oauthClient } from "@openperf/server/postgres";
import { getSessionFromCtx } from "better-auth/api";
import { eq } from "drizzle-orm";

import { findOrganizationIds } from "./find-organization-ids";
import { readAuthBody } from "./read-auth-body";
import { recordAuthEvent } from "./record-auth-event";
import type { AuthAuditParams } from "./types";

interface RecordConsentParams extends AuthAuditParams {}

export const recordConsent = async ({ clickhouse, context, database }: RecordConsentParams) => {
  const session = await getSessionFromCtx(context);
  const body = readAuthBody(context.body);
  const query = new URLSearchParams(body.oauth_query ?? "");
  const clientId = query.get("client_id");
  const organizationId: unknown = session?.session.activeOrganizationId;

  if (!session || !clientId || typeof organizationId !== "string") {
    return;
  }

  const [memberships, [client]] = await Promise.all([
    findOrganizationIds({ database, userId: session.user.id }),
    database
      .select({ name: oauthClient.name })
      .from(oauthClient)
      .where(eq(oauthClient.clientId, clientId))
      .limit(1),
  ]);
  const name = client?.name ?? clientId;

  await recordAuthEvent({
    clickhouse,
    headers: context.headers,
    oauthClient: { id: clientId, name },
    organizationIds: memberships.filter((id) => id === organizationId),
    user: session.user,
    event: {
      action: "oauth.consent_granted",
      target: { type: "oauth_client", id: clientId, label: name },
      details: { scope: body.scope ?? query.get("scope") },
    },
  });
};
