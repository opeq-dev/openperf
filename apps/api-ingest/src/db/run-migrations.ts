import { existsSync } from "node:fs";
import { dirname, join } from "node:path";

import { getClickhouseConfig, runClickhouseMigrations } from "@openperf/server/clickhouse";
import { logger } from "@openperf/server/logging";

import { environment } from "../config/environment";

export const runMigrations = async () => {
  const directory = join(dirname(Bun.main), "migrations");

  logger.info(
    {
      output: await runClickhouseMigrations({
        ...getClickhouseConfig(environment),
        ...(existsSync(directory) ? { directory } : {}),
      }),
    },
    "ClickHouse migrations applied",
  );
};
