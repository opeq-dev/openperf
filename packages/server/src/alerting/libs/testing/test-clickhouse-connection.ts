import {
  ClickhouseConnection,
  clickhouseEnvSchema,
  getClickhouseConfig,
} from "../../../platform/clickhouse";

export const testClickhouseConnection = new ClickhouseConnection(
  getClickhouseConfig(
    clickhouseEnvSchema.parse({
      CLICKHOUSE_URL: "http://127.0.0.1:1",
      CLICKHOUSE_USER: "test",
      CLICKHOUSE_PASSWORD: "test",
      CLICKHOUSE_DATABASE: "test",
    }),
  ),
);
