import { getTestDatabaseUrl, getTestRedisUrl } from "@openperf/server/testing";

export const TEST_ENCRYPTION_KEY = "b3BlbnBlcmYtdGVzdC1rZXktb3BlbnBlcmYtdGVzdCE=";

export const TEST_API_DATABASE_URL = getTestDatabaseUrl("openperf_api_test");

export const TEST_API_CLICKHOUSE_DATABASE = "openperf_api_test";

export const TEST_API_REDIS_URL = getTestRedisUrl(14);

export const TEST_API_REDIS_CACHE_URL = getTestRedisUrl(11);

export const TEST_API_STORAGE = {
  STORAGE_S3_ENDPOINT: process.env.TEST_STORAGE_S3_ENDPOINT ?? "http://localhost:9000",
  STORAGE_S3_BUCKET: process.env.TEST_STORAGE_S3_BUCKET ?? "openperf",
  STORAGE_S3_REGION: "us-east-1",
  STORAGE_S3_ACCESS_KEY_ID: process.env.TEST_STORAGE_S3_ACCESS_KEY_ID ?? "openperf",
  STORAGE_S3_SECRET_ACCESS_KEY: process.env.TEST_STORAGE_S3_SECRET_ACCESS_KEY ?? "openperf-secret",
};
