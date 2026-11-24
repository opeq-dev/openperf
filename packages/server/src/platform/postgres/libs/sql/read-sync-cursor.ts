import { type SQL, sql } from "drizzle-orm";

import { syncCursor } from "../../schemas";

interface ReadSyncCursorParams {
  database: {
    execute<TRow extends Record<string, unknown>>(query: SQL): PromiseLike<TRow[]>;
  };
  name: string;
}

export const readSyncCursor = async ({ database, name }: ReadSyncCursorParams) => {
  const [cursor] = await database.execute<{ startedAt: Date; syncedAt: Date | null }>(
    sql`SELECT now() AS "startedAt", (
      SELECT ${syncCursor.syncedAt} FROM ${syncCursor} WHERE ${syncCursor.name} = ${name}
    ) AS "syncedAt"`,
  );

  if (!cursor) {
    throw new Error(`Sync cursor query returned no row for ${name}`);
  }

  return cursor;
};
