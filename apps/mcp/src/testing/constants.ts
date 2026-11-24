import { getTestDatabaseUrl, getTestRedisUrl } from "@openperf/server/testing";

export const TEST_MCP_DATABASE_URL = getTestDatabaseUrl("openperf_mcp_test");

export const TEST_MCP_CLICKHOUSE_DATABASE = "openperf_mcp_test";

export const TEST_MCP_REDIS_URL = getTestRedisUrl(12);
