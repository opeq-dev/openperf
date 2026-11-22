import { setupTestInfrastructure } from "@openperf/server/testing";

import {
  TEST_API_CLICKHOUSE_DATABASE,
  TEST_API_DATABASE_URL,
  TEST_API_REDIS_URL,
} from "./constants";

export default () =>
  setupTestInfrastructure({
    databaseUrl: TEST_API_DATABASE_URL,
    clickhouseDatabase: TEST_API_CLICKHOUSE_DATABASE,
    redisUrl: TEST_API_REDIS_URL,
  });
