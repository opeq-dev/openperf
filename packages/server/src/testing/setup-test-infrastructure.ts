import { RedisClient, SQL } from "bun";

import { alertQueueOptions } from "../alerting";
import { auditQueueOptions } from "../audit";
import { ingestQueueOptions } from "../ingest";
import { integrationQueueOptions } from "../integrations";
import { runClickhouseMigrations } from "../platform/clickhouse";
import { emailQueueOptions } from "../platform/email";
import {
  createBoss,
  createDatabase,
  ensureQueues,
  runPostgresMigrations,
} from "../platform/postgres";
import { webhookQueueOptions } from "../webhooks";
import { TEST_CLICKHOUSE_PASSWORD, TEST_CLICKHOUSE_URL, TEST_CLICKHOUSE_USER } from "./constants";
import { createTestClickhouse } from "./create-test-clickhouse";

interface SetupTestInfrastructureParams {
  clickhouseDatabase: string;
  databaseUrl: string;
  redisUrl: string;
}

export const setupTestInfrastructure = async (params: SetupTestInfrastructureParams) => {
  const url = new URL(params.databaseUrl);
  const name = url.pathname.slice(1);
  const postgres = new SQL({ url: Object.assign(new URL(url), { pathname: "/postgres" }).href });

  await postgres.unsafe(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`);
  await postgres.unsafe(`CREATE DATABASE "${name}"`);
  await postgres.close();

  const { client, database } = createDatabase({ url: params.databaseUrl });
  await runPostgresMigrations(database);
  const boss = createBoss({ client });
  await boss.start();
  await ensureQueues({
    boss,
    queues: {
      ...alertQueueOptions,
      ...webhookQueueOptions,
      ...auditQueueOptions,
      ...integrationQueueOptions,
      ...ingestQueueOptions,
      ...emailQueueOptions,
    },
  });
  await boss.stop({ graceful: false });
  await client.close();

  const redis = new RedisClient(params.redisUrl);
  await redis.send("FLUSHDB", []);
  redis.close();

  const admin = createTestClickhouse("default");
  await admin.command(`DROP DATABASE IF EXISTS ${params.clickhouseDatabase} SYNC`);
  await admin.command(`CREATE DATABASE ${params.clickhouseDatabase}`);
  await admin.close();

  await runClickhouseMigrations({
    url: TEST_CLICKHOUSE_URL,
    database: params.clickhouseDatabase,
    username: TEST_CLICKHOUSE_USER,
    password: TEST_CLICKHOUSE_PASSWORD,
  });
};
