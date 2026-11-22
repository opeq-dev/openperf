import { fileURLToPath } from "node:url";

import { migrate } from "drizzle-orm/bun-sql/migrator";

import type { Database } from "./database";

export const runPostgresMigrations = async (database: Database) => {
  await migrate(database, {
    migrationsFolder: fileURLToPath(new URL("migrations", import.meta.url)),
  });
};
