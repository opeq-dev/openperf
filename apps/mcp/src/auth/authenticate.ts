import { findApiToken, readApiToken, readBearerToken } from "@openperf/server/access";
import { type Database, member, oauthClient, user } from "@openperf/server/postgres";
import { MCP_READ_SCOPE, MCP_WRITE_SCOPE } from "@openperf/shared";
import { and, eq } from "drizzle-orm";

import type { AuthenticatedPrincipal, VerifyAccessToken } from "../types";

interface AuthenticateParams {
  authorization: null | string;
  database: Database;
  verifyAccessToken: VerifyAccessToken;
}

export const authenticate = async ({
  authorization,
  database,
  verifyAccessToken,
}: AuthenticateParams): Promise<AuthenticatedPrincipal | null> => {
  const apiToken = readApiToken(authorization);

  if (apiToken) {
    const found = await findApiToken({ database, token: apiToken });

    return found
      ? {
          id: `token:${found.id}`,
          actor: { type: "api_token", id: found.id, label: found.name },
          oauthClient: null,
          organizationId: found.organizationId,
          role: null,
          userId: null,
          writable: found.scope === "write",
        }
      : null;
  }

  const bearer = readBearerToken(authorization);
  const claims = bearer ? await verifyAccessToken(bearer) : null;

  if (!claims?.scopes.includes(MCP_READ_SCOPE)) {
    return null;
  }

  const [[found], [client]] = await Promise.all([
    database
      .select({ role: member.role, name: user.name, email: user.email })
      .from(member)
      .innerJoin(user, eq(user.id, member.userId))
      .where(
        and(eq(member.organizationId, claims.organizationId), eq(member.userId, claims.userId)),
      )
      .limit(1),
    database
      .select({ name: oauthClient.name })
      .from(oauthClient)
      .where(eq(oauthClient.clientId, claims.clientId))
      .limit(1),
  ]);

  return found
    ? {
        id: `user:${claims.userId}`,
        actor: { type: "user", id: claims.userId, label: found.name || found.email },
        oauthClient: { id: claims.clientId, name: client?.name ?? claims.clientId },
        organizationId: claims.organizationId,
        role: found.role,
        userId: claims.userId,
        writable: claims.scopes.includes(MCP_WRITE_SCOPE),
      }
    : null;
};
