import { type BunReservedSqlLike, type BunSqlLike, type Db, fromBunSql } from "pg-boss";

const releaseAfterRollback = (reserved: BunReservedSqlLike): BunReservedSqlLike => ({
  unsafe: (text, values) => reserved.unsafe(text, values),
  release: () => {
    void reserved
      .unsafe("ROLLBACK")
      .catch(() => undefined)
      .finally(() => reserved.release());
  },
});

export const createBossDatabase = (client: BunSqlLike): Db => {
  const database = fromBunSql({
    unsafe: (text, values) => client.unsafe(text, values),
    reserve: async () => releaseAfterRollback(await client.reserve()),
    ...(client.listen ? { listen: client.listen.bind(client) } : {}),
  });

  return {
    ...database,
    executeSql: async (text, values) => {
      const result = await database.executeSql(text, values);
      return {
        ...result,
        rows: result.rows.map((row: Record<string, unknown>) =>
          typeof row.ids === "string"
            ? Object.assign(row, { ids: row.ids.slice(1, -1).split(",").filter(Boolean) })
            : row,
        ),
      };
    },
  };
};
