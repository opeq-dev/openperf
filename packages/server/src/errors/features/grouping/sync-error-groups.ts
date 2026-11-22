import { and, asc, gt, sql } from "drizzle-orm";

import type { ClickhouseConnection } from "../../../platform/clickhouse";
import { type Database, errorGroup, syncCursor } from "../../../platform/postgres";
import {
  ERROR_GROUP_SYNC_OVERLAP_MS,
  ERROR_GROUP_SYNC_PAGE_SIZE,
  ERROR_GROUPS_TABLE,
} from "../../constants";
import { writeErrorGroups } from "./write-error-groups";

interface SyncErrorGroupsParams {
  connection: Pick<ClickhouseConnection, "insert">;
  database: Database;
  pageSize?: number;
}

export const syncErrorGroups = async ({
  connection,
  database,
  pageSize = ERROR_GROUP_SYNC_PAGE_SIZE,
}: SyncErrorGroupsParams): Promise<number> => {
  const [cursor] = await database.execute<{ startedAt: Date; syncedAt: Date | null }>(
    sql`SELECT now() AS "startedAt", (
      SELECT ${syncCursor.syncedAt} FROM ${syncCursor} WHERE ${syncCursor.name} = ${ERROR_GROUPS_TABLE}
    ) AS "syncedAt"`,
  );

  if (!cursor) {
    throw new Error("Error group sync cursor query returned no row");
  }

  let after = "";
  let synced = 0;
  let page: (typeof errorGroup.$inferSelect)[];

  do {
    page = await database
      .select()
      .from(errorGroup)
      .where(
        and(
          gt(errorGroup.id, after),
          cursor.syncedAt
            ? gt(
                errorGroup.updatedAt,
                new Date(cursor.syncedAt.getTime() - ERROR_GROUP_SYNC_OVERLAP_MS),
              )
            : undefined,
        ),
      )
      .orderBy(asc(errorGroup.id))
      .limit(pageSize);

    await writeErrorGroups({ connection, groups: page });
    synced += page.length;
    after = page.at(-1)?.id ?? after;
  } while (page.length === pageSize);

  await database
    .insert(syncCursor)
    .values({ name: ERROR_GROUPS_TABLE, syncedAt: cursor.startedAt })
    .onConflictDoUpdate({
      target: syncCursor.name,
      set: { syncedAt: cursor.startedAt },
    });

  return synced;
};
