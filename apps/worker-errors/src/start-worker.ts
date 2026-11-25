import { alertQueueOptions, enqueueIssueSignals } from "@openperf/server/alerting";
import { ClickhouseConnection, getClickhouseConfig } from "@openperf/server/clickhouse";
import { observeErrorGroups, ThrottledGroupFold } from "@openperf/server/errors";
import { createHealthz, handleShutdown, serveHealth } from "@openperf/server/health";
import {
  createDrainer,
  ERROR_INTAKE_TABLE,
  findSourceMaps,
  hasSourceMaps,
  processErrorIntake,
  SourceMapResolver,
} from "@openperf/server/ingest";
import { configureLogging } from "@openperf/server/logging";
import { createBoss, createDatabase, ensureQueues } from "@openperf/server/postgres";
import { createObjectStorage } from "@openperf/server/storage";
import { RedisClient } from "bun";

import {
  DATABASE_STATEMENT_TIMEOUT_MS,
  ERROR_INTAKE_TIMEOUT_MS,
  SYMBOLICATION_TIMEOUT_MS,
} from "./config/constants";
import { environment } from "./config/environment";
import { registerErrorGroupWorkers } from "./jobs";

export const startWorker = async () => {
  configureLogging({ level: environment.LOG_LEVEL });

  const { client, database } = createDatabase({
    url: environment.DATABASE_URL,
    maxConnections: environment.DATABASE_MAX_CONNECTIONS,
    statementTimeoutMs: DATABASE_STATEMENT_TIMEOUT_MS,
  });
  const clickhouse = new ClickhouseConnection(getClickhouseConfig(environment));
  const redis = new RedisClient(environment.REDIS_STATE_URL);
  const boss = createBoss({ client });
  let state: "running" | "starting" | "stopping" = "starting";

  const storage = createObjectStorage(environment);
  const sourceMaps =
    storage &&
    new SourceMapResolver({
      hasSourceMaps: (projectId) => hasSourceMaps(database, projectId),
      findSourceMaps: (params) => findSourceMaps(database, params),
      readSourceMap: (storageKey) => storage.file(storageKey).text(),
      maxBytes: environment.SOURCE_MAP_CACHE_BYTES,
    });
  const groupFold = new ThrottledGroupFold({
    fold: (observations) =>
      observeErrorGroups({
        database,
        observations,
        publishSignals: (transaction, signals) =>
          enqueueIssueSignals({ boss, transaction, signals }),
      }),
    flushMs: environment.ERROR_GROUP_FLUSH_MS,
  });
  const errorIntake = createDrainer({
    connection: clickhouse,
    redis,
    tables: [ERROR_INTAKE_TABLE],
    prepare: (rows, signal) =>
      processErrorIntake({
        rows,
        signal,
        resolver: sourceMaps,
        timeoutMs: SYMBOLICATION_TIMEOUT_MS,
        fold: (observations) => groupFold.fold(observations),
      }),
    prepareTimeoutMs: ERROR_INTAKE_TIMEOUT_MS,
  });

  await boss.start();
  await ensureQueues({ boss, queues: alertQueueOptions });
  await registerErrorGroupWorkers({ boss, database, clickhouse });
  groupFold.start();
  errorIntake.start();
  state = "running";

  const server = serveHealth({
    port: environment.PORT,
    healthz: createHealthz({
      checks: { clickhouse, postgres: client, redis },
      required: ["postgres", "redis"],
      details: { errorIntake: () => errorIntake.stats() },
      isRunning: () => state === "running",
    }),
  });

  handleShutdown({
    stop: async () => {
      state = "stopping";
      await server.stop();
      await errorIntake.stop();
      await groupFold.stop();
      await boss.stop({ graceful: true, timeout: 20_000 });
      await clickhouse.close();
      redis.close();
      await client.close();
    },
  });
};
