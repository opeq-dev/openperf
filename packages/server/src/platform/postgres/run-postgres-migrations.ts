import { fileURLToPath } from "node:url";

import { migrate } from "drizzle-orm/bun-sql/migrator";

import type { Database } from "./database";

export const runPostgresMigrations = async (
  database: Database,
  directory = fileURLToPath(new URL("migrations", import.meta.url)),
) => {
  await migrate(database, { migrationsFolder: directory });
};
