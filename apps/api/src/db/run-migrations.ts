import { existsSync } from "node:fs";
import { dirname, join } from "node:path";

import { configureLogging, logger } from "@openperf/server/logging";
import { createDatabase, runPostgresMigrations } from "@openperf/server/postgres";

import { readMigrationEnvironment } from "../config";

export const runMigrations = async () => {
  const environment = readMigrationEnvironment();
  configureLogging({ level: environment.LOG_LEVEL });
  const { client, database } = createDatabase({ url: environment.DATABASE_URL });
  const bundledMigrations = join(dirname(Bun.main), "migrations");

  try {
    await runPostgresMigrations(
      database,
      existsSync(bundledMigrations) ? bundledMigrations : undefined,
    );
    logger.info("PostgreSQL migrations applied");
  } finally {
    await client.close();
  }
};
