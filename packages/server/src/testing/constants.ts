export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? "postgres://openperf:openperf@localhost:5432/openperf_test";

export const TEST_DATABASE_MAX_CONNECTIONS = 4;

export const TEST_REDIS_URL = process.env.TEST_REDIS_URL ?? "redis://localhost:6379/15";

export const TEST_CLICKHOUSE_URL = process.env.TEST_CLICKHOUSE_URL ?? "http://localhost:8123";

export const TEST_CLICKHOUSE_DATABASE = process.env.TEST_CLICKHOUSE_DATABASE ?? "openperf_test";

export const TEST_CLICKHOUSE_USER = process.env.TEST_CLICKHOUSE_USER ?? "openperf_test";

export const TEST_CLICKHOUSE_PASSWORD = process.env.TEST_CLICKHOUSE_PASSWORD ?? "openperf";
