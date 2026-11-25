import { scheduleAlertQueues } from "@openperf/server/alerting";
import { scheduleAuditQueues } from "@openperf/server/audit";
import { createCache } from "@openperf/server/cache";
import { ClickhouseConnection, getClickhouseConfig, ReadCache } from "@openperf/server/clickhouse";
import { emailQueueOptions } from "@openperf/server/email";
import { createHealthz, handleShutdown, serveHealth } from "@openperf/server/health";
import { ingestQueueOptions } from "@openperf/server/ingest";
import { createIntegrations, scheduleIntegrationQueues } from "@openperf/server/integrations";
import { configureLogging } from "@openperf/server/logging";
import { createBoss, createDatabase, ensureQueues } from "@openperf/server/postgres";
import { scheduleReplayQueues } from "@openperf/server/replays";
import { createObjectStorage } from "@openperf/server/storage";
import { scheduleWebhookQueues } from "@openperf/server/webhooks";

import { DATABASE_STATEMENT_TIMEOUT_MS } from "./config/constants";
import { environment } from "./config/environment";
import {
  registerAlertWorkers,
  registerAuditWorkers,
  registerEmailWorkers,
  registerIntegrationWorkers,
  registerProjectWorkers,
  registerReplayWorkers,
  registerWebhookWorkers,
} from "./jobs";

export const startWorker = async () => {
  configureLogging({ level: environment.LOG_LEVEL });

  const { client, database } = createDatabase({
    url: environment.DATABASE_URL,
    maxConnections: environment.DATABASE_MAX_CONNECTIONS,
    statementTimeoutMs: DATABASE_STATEMENT_TIMEOUT_MS,
  });
  const clickhouse = new ClickhouseConnection(getClickhouseConfig(environment));
  const cache = createCache({ namespace: "cache", redis: { url: environment.REDIS_CACHE_URL } });
  const boss = createBoss({ client, supervise: true });
  const integrations = createIntegrations({ env: environment });
  const storage = createObjectStorage(environment);
  let state: "running" | "starting" | "stopping" = "starting";

  await boss.start();
  await Promise.all([
    scheduleAlertQueues(boss),
    scheduleWebhookQueues(boss),
    scheduleAuditQueues(boss),
    scheduleIntegrationQueues(boss),
    scheduleReplayQueues(boss),
    ensureQueues({ boss, queues: { ...ingestQueueOptions, ...emailQueueOptions } }),
  ]);
  await Promise.all([
    registerAlertWorkers({
      boss,
      database,
      clickhouse,
      config: { appOrigin: environment.APP_DASHBOARD_ORIGIN, integrations, email: environment },
      retentionDays: environment.ALERT_EVENT_RETENTION_DAYS,
      deliveryConcurrency: environment.JOB_CONCURRENCY,
      evaluationConcurrency: environment.JOB_CONCURRENCY,
    }),
    registerAuditWorkers({ boss, clickhouse, database }),
    registerProjectWorkers({
      boss,
      cache: new ReadCache({ cache, clickhouse }),
      clickhouse,
      database,
      storage,
    }),
    registerReplayWorkers({ boss, storage }),
    registerIntegrationWorkers({ boss, database, integrations, apiOrigin: environment.API_ORIGIN }),
    registerEmailWorkers({
      boss,
      config: environment,
      logSkippedContent: environment.NODE_ENV !== "production",
    }),
    registerWebhookWorkers({
      boss,
      database,
      encryptionKey: environment.INTEGRATIONS_ENCRYPTION_KEY,
      deliveryConcurrency: environment.JOB_CONCURRENCY,
    }),
  ]);
  state = "running";

  const server = serveHealth({
    port: environment.PORT,
    healthz: createHealthz({
      checks: { clickhouse, postgres: client },
      required: ["postgres"],
      isRunning: () => state === "running",
    }),
  });

  handleShutdown({
    stop: async () => {
      state = "stopping";
      await server.stop();
      await boss.stop({ graceful: true, timeout: 20_000 });
      await clickhouse.close();
      cache.disconnect();
      await client.close();
    },
  });
};
