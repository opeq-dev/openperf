import { TEST_CLICKHOUSE_DATABASE, TEST_DATABASE_URL, TEST_REDIS_URL } from "./constants";
import { setupTestInfrastructure } from "./setup-test-infrastructure";

export default () =>
  setupTestInfrastructure({
    databaseUrl: TEST_DATABASE_URL,
    clickhouseDatabase: TEST_CLICKHOUSE_DATABASE,
    redisUrl: TEST_REDIS_URL,
  });
