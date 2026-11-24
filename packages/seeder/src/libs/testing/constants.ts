import { getTestDatabaseUrl } from "@openperf/server/testing";

export const TEST_SEEDER_STORAGE = {
  STORAGE_S3_ENDPOINT: process.env.TEST_STORAGE_S3_ENDPOINT ?? "http://localhost:9000",
  STORAGE_S3_BUCKET: process.env.TEST_STORAGE_S3_BUCKET ?? "openperf",
  STORAGE_S3_REGION: "us-east-1",
  STORAGE_S3_ACCESS_KEY_ID: process.env.TEST_STORAGE_S3_ACCESS_KEY_ID ?? "openperf",
  STORAGE_S3_SECRET_ACCESS_KEY: process.env.TEST_STORAGE_S3_SECRET_ACCESS_KEY ?? "openperf-secret",
};

export const TEST_SEEDER_DATABASE_URL = getTestDatabaseUrl("openperf_seeder_test");

export const TEST_SEEDER_CLICKHOUSE_DATABASE = "openperf_seeder_test";
