import {
  TEST_CLICKHOUSE_PASSWORD,
  TEST_CLICKHOUSE_URL,
  TEST_CLICKHOUSE_USER,
} from "@openperf/server/testing";

import { QuotaAwareClickhouseConnection } from "../quota-aware-clickhouse-connection";
import { TEST_SEEDER_CLICKHOUSE_DATABASE } from "./constants";

export const createTestSeederClickhouse = () =>
  new QuotaAwareClickhouseConnection({
    url: TEST_CLICKHOUSE_URL,
    database: TEST_SEEDER_CLICKHOUSE_DATABASE,
    username: TEST_CLICKHOUSE_USER,
    password: TEST_CLICKHOUSE_PASSWORD,
    limits: {
      externalGroupByBytes: 536_870_912,
      externalSortBytes: 536_870_912,
      maxExecutionTime: 60,
      maxMemoryUsage: 1_073_741_824,
    },
  });
