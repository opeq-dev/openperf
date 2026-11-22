import { getClickhouseConfig, runClickhouseMigrations } from "@openperf/server/clickhouse";
import { configureLogging, logger } from "@openperf/server/logging";

import { environment } from "../config/environment";

configureLogging({ level: environment.LOG_LEVEL });

logger.info(
  { output: await runClickhouseMigrations(getClickhouseConfig(environment)) },
  "ClickHouse migrations applied",
);
