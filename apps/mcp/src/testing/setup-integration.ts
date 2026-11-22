import { setupTestInfrastructure } from "@openperf/server/testing";

import {
  TEST_MCP_CLICKHOUSE_DATABASE,
  TEST_MCP_DATABASE_URL,
  TEST_MCP_REDIS_URL,
} from "./constants";

export default () =>
  setupTestInfrastructure({
    databaseUrl: TEST_MCP_DATABASE_URL,
    clickhouseDatabase: TEST_MCP_CLICKHOUSE_DATABASE,
    redisUrl: TEST_MCP_REDIS_URL,
  });
