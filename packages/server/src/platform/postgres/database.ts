import { SQL } from "bun";
import { drizzle } from "drizzle-orm/bun-sql";

interface CreateDatabaseParams {
  maxConnections?: number;
  statementTimeoutMs?: number;
  url: string;
}

export const createDatabase = ({
  url,
  maxConnections,
  statementTimeoutMs,
}: CreateDatabaseParams) => {
  const client = new SQL({
    url,
    ...(maxConnections === undefined ? {} : { max: maxConnections }),
    ...(statementTimeoutMs === undefined
      ? {}
      : { connection: { statement_timeout: statementTimeoutMs } }),
  });

  return { client, database: drizzle({ client }) };
};

export type Database = ReturnType<typeof createDatabase>["database"];

export type DatabaseTransaction = Parameters<Parameters<Database["transaction"]>[0]>[0];
