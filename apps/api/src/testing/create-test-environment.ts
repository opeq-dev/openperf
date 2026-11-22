import { generateKeyPairSync } from "node:crypto";

import {
  TEST_CLICKHOUSE_PASSWORD,
  TEST_CLICKHOUSE_URL,
  TEST_CLICKHOUSE_USER,
} from "@openperf/server/testing";
import { memo } from "radashi";

import { readEnvironment } from "../config";
import {
  TEST_API_CLICKHOUSE_DATABASE,
  TEST_API_DATABASE_URL,
  TEST_API_REDIS_CACHE_URL,
  TEST_API_REDIS_URL,
  TEST_API_STORAGE,
  TEST_ENCRYPTION_KEY,
} from "./constants";

export const createTestEnvironment = memo(() =>
  readEnvironment({
    NODE_ENV: "test",
    DATABASE_URL: TEST_API_DATABASE_URL,
    DATABASE_MAX_CONNECTIONS: "4",
    CLICKHOUSE_URL: TEST_CLICKHOUSE_URL,
    CLICKHOUSE_USER: TEST_CLICKHOUSE_USER,
    CLICKHOUSE_PASSWORD: TEST_CLICKHOUSE_PASSWORD,
    CLICKHOUSE_DATABASE: TEST_API_CLICKHOUSE_DATABASE,
    REDIS_STATE_URL: TEST_API_REDIS_URL,
    REDIS_CACHE_URL: TEST_API_REDIS_CACHE_URL,
    BETTER_AUTH_SECRET: "unit-test-secret-unit-test-secret-000000",
    API_ORIGIN: "http://localhost:4000",
    APP_DASHBOARD_ORIGIN: "http://localhost:3000",
    INTEGRATIONS_ENCRYPTION_KEY: TEST_ENCRYPTION_KEY,
    SLACK_CLIENT_ID: "slack-test-client",
    SLACK_CLIENT_SECRET: "slack-test-secret",
    DISCORD_CLIENT_ID: "discord-test-client",
    DISCORD_CLIENT_SECRET: "discord-test-secret",
    DISCORD_BOT_TOKEN: "discord-test-bot-token",
    TELEGRAM_BOT_TOKEN: "123456:test-token",
    TELEGRAM_BOT_USERNAME: "openperf_test_bot",
    TELEGRAM_WEBHOOK_SECRET: "test-webhook-secret-0000",
    LINEAR_CLIENT_ID: "linear-test-client",
    LINEAR_CLIENT_SECRET: "linear-test-secret",
    GITHUB_APP_ID: "1",
    GITHUB_APP_SLUG: "openperf-test",
    GITHUB_APP_PRIVATE_KEY: generateKeyPairSync("rsa", {
      modulusLength: 2048,
      publicKeyEncoding: { type: "spki", format: "pem" },
      privateKeyEncoding: { type: "pkcs1", format: "pem" },
    }).privateKey,
    GITHUB_CLIENT_ID: "github-test-client",
    GITHUB_CLIENT_SECRET: "github-test-secret",
    ...TEST_API_STORAGE,
  }),
);
