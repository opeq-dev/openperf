export const TEST_INGEST_DATABASE_URL =
  process.env.TEST_INGEST_DATABASE_URL ??
  "postgresql://openperf:openperf@localhost:5432/openperf_ingest_test";

export const TEST_INGEST_CLICKHOUSE_DATABASE = "openperf_ingest_test";

export const TEST_INGEST_REDIS_URL =
  process.env.TEST_INGEST_REDIS_URL ?? "redis://localhost:6379/13";
