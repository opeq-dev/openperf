import { and, gt, lte, sql } from "drizzle-orm";
import { ulid } from "ulid";

import type { ClickhouseConnection } from "../platform/clickhouse";
import { apiToken, type Database, syncCursor } from "../platform/postgres";
import { API_TOKEN_EXPIRY_CURSOR } from "./constants";
import { toAuditRow } from "./to-audit-row";
import { writeAuditEvents } from "./write-audit-events";

interface RecordExpiredApiTokensParams {
  clickhouse: Pick<ClickhouseConnection, "insert">;
  database: Database;
}

export const recordExpiredApiTokens = async ({
  clickhouse,
  database,
}: RecordExpiredApiTokensParams) => {
  const [cursor] = await database.execute<{ startedAt: Date; syncedAt: Date | null }>(
    sql`SELECT now() AS "startedAt", (
      SELECT ${syncCursor.syncedAt} FROM ${syncCursor} WHERE ${syncCursor.name} = ${API_TOKEN_EXPIRY_CURSOR}
    ) AS "syncedAt"`,
  );

  if (!cursor) {
    throw new Error("API token expiry cursor query returned no row");
  }

  const expired = await database
    .select({
      id: apiToken.id,
      name: apiToken.name,
      organizationId: apiToken.organizationId,
      expiresAt: apiToken.expiresAt,
    })
    .from(apiToken)
    .where(
      and(
        gt(
          apiToken.expiresAt,
          cursor.syncedAt ?? new Date(cursor.startedAt.getTime() - 86_400_000),
        ),
        lte(apiToken.expiresAt, cursor.startedAt),
      ),
    );

  await writeAuditEvents({
    clickhouse,
    rows: expired.map((token) =>
      toAuditRow({
        id: ulid(),
        occurredAt: cursor.startedAt,
        context: {
          organizationId: token.organizationId,
          actor: { type: "system", id: "system", label: "OpenPerf" },
          oauthClient: null,
          source: "system",
          ip: null,
          userAgent: null,
          requestId: null,
        },
        event: {
          action: "api_token.expired",
          target: { type: "api_token", id: token.id, label: token.name },
          details: { expiresAt: token.expiresAt?.toISOString() },
        },
      }),
    ),
  });

  await database
    .insert(syncCursor)
    .values({ name: API_TOKEN_EXPIRY_CURSOR, syncedAt: cursor.startedAt })
    .onConflictDoUpdate({
      target: syncCursor.name,
      set: { syncedAt: cursor.startedAt },
    });
};
