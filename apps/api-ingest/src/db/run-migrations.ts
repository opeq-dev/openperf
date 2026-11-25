import { dirname, join } from "node:path";

import { getClickhouseConfig, runClickhouseMigrations } from "@openperf/server/clickhouse";
import { logger } from "@openperf/server/logging";

import { environment } from "../config/environment";

const besideExecutable = (name: string) => join(dirname(process.execPath), name);

export const runMigrations = async () => {
  logger.info(
    {
      output: await runClickhouseMigrations({
        ...getClickhouseConfig(environment),
        ...(Bun.isStandaloneExecutable
          ? { binary: besideExecutable("dbmate"), directory: besideExecutable("migrations") }
          : {}),
      }),
    },
    "ClickHouse migrations applied",
  );
};
