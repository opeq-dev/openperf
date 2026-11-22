export const TEST_MCP_DATABASE_URL =
  process.env.TEST_MCP_DATABASE_URL ??
  "postgresql://openperf:openperf@localhost:5432/openperf_mcp_test";

export const TEST_MCP_CLICKHOUSE_DATABASE = "openperf_mcp_test";

export const TEST_MCP_REDIS_URL = process.env.TEST_MCP_REDIS_URL ?? "redis://localhost:6379/12";
