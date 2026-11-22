import { setupTestInfrastructure } from "@openperf/server/testing";

import {
  TEST_INGEST_CLICKHOUSE_DATABASE,
  TEST_INGEST_DATABASE_URL,
  TEST_INGEST_REDIS_URL,
} from "./constants";

export default () =>
  setupTestInfrastructure({
    databaseUrl: TEST_INGEST_DATABASE_URL,
    clickhouseDatabase: TEST_INGEST_CLICKHOUSE_DATABASE,
    redisUrl: TEST_INGEST_REDIS_URL,
  });
