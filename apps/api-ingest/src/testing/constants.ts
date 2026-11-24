import { getTestDatabaseUrl, getTestRedisUrl } from "@openperf/server/testing";

export const TEST_INGEST_DATABASE_URL = getTestDatabaseUrl("openperf_ingest_test");

export const TEST_INGEST_CLICKHOUSE_DATABASE = "openperf_ingest_test";

export const TEST_INGEST_REDIS_URL = getTestRedisUrl(13);
