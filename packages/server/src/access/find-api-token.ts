import { and, eq, gt, isNull, or } from "drizzle-orm";

import { apiToken, type Database } from "../platform/postgres";
import { API_TOKEN_TOUCH_INTERVAL_MS } from "./constants";
import { hashApiToken } from "./hash-api-token";
import type { ApiTokenPrincipal } from "./types";

interface FindApiTokenParams {
  database: Database;
  token: string;
}

export const findApiToken = async ({
  database,
  token,
}: FindApiTokenParams): Promise<ApiTokenPrincipal | null> => {
  const now = new Date();
  const [row] = await database
    .select({
      id: apiToken.id,
      name: apiToken.name,
      organizationId: apiToken.organizationId,
      scope: apiToken.scope,
      lastUsedAt: apiToken.lastUsedAt,
    })
    .from(apiToken)
    .where(
      and(
        eq(apiToken.tokenHash, hashApiToken(token)),
        or(isNull(apiToken.expiresAt), gt(apiToken.expiresAt, now)),
      ),
    )
    .limit(1);

  if (!row) {
    return null;
  }

  if (!row.lastUsedAt || now.getTime() - row.lastUsedAt.getTime() > API_TOKEN_TOUCH_INTERVAL_MS) {
    database
      .update(apiToken)
      .set({ lastUsedAt: now })
      .where(eq(apiToken.id, row.id))
      .catch(() => undefined);
  }

  return { id: row.id, name: row.name, organizationId: row.organizationId, scope: row.scope };
};
