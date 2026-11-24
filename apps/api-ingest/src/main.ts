import { createCache } from "@openperf/server/cache";
import { ClickhouseConnection, getClickhouseConfig } from "@openperf/server/clickhouse";
import { handleShutdown } from "@openperf/server/health";
import { RateLimiter } from "@openperf/server/http";
import {
  createProjectKeyResolver,
  IngestPipeline,
  resolveProjectKey,
} from "@openperf/server/ingest";
import { configureLogging, logger } from "@openperf/server/logging";
import { createDatabase } from "@openperf/server/postgres";
import { createObjectStorage } from "@openperf/server/storage";
import { RedisClient } from "bun";

import { environment } from "./config/environment";
import { ErrorDeduplicator } from "./idempotency/error-deduplicator";
import { IngestDeduplicator } from "./idempotency/ingest-deduplicator";
import { IngestService } from "./ingest/ingest.service";
import { createServer } from "./routes/server";

configureLogging({ level: environment.LOG_LEVEL });

const { client: postgresClient, database } = createDatabase({ url: environment.DATABASE_URL });
const redis = new RedisClient(environment.REDIS_STATE_URL);
const clickhouse = new ClickhouseConnection(getClickhouseConfig(environment));

const pipeline = new IngestPipeline({
  connection: clickhouse,
  redis,
  config: environment,
});
const cache = createCache({
  namespace: "cache",
  redis: { url: environment.REDIS_CACHE_URL },
  l1: { maxBytes: 4 * 1024 * 1024, ttlMs: 5000 },
});
const ingest = new IngestService({
  pipeline,
  limits: {
    attributes: environment.OTLP_MAX_ATTRIBUTES,
    records: environment.OTLP_MAX_RECORDS,
  },
  errorDeduplicator: new ErrorDeduplicator({
    redis,
    windowMs: environment.INGEST_IDEMPOTENCY_WINDOW_MS,
  }),
});
const limiter = new RateLimiter({
  redis,
  prefix: "ingest:ratelimit",
  limit: environment.INGEST_RATE_LIMIT_PER_MINUTE,
  windowMs: 60_000,
});
const ipLimiter = new RateLimiter({
  redis,
  prefix: "ingest:ratelimit",
  limit: environment.INGEST_IP_RATE_LIMIT_PER_MINUTE,
  windowMs: 60_000,
});

const replayRateLimiter = new RateLimiter({
  redis,
  prefix: "ingest:replay-ratelimit",
  limit: environment.INGEST_REPLAY_RATE_LIMIT_PER_MINUTE,
  windowMs: 60_000,
});

const replayLimiter = new RateLimiter({
  redis,
  prefix: "ingest:replay-bytes",
  limit: environment.INGEST_REPLAY_BYTES_PER_MINUTE,
  windowMs: 60_000,
});

const deduplicator = new IngestDeduplicator({
  redis,
  windowMs: environment.INGEST_IDEMPOTENCY_WINDOW_MS,
});

pipeline.start();
const server = createServer({
  deduplicator,
  ingest,
  ipLimiter,
  limiter,
  replayLimiter,
  replayRateLimiter,
  storage: createObjectStorage(environment),
  resolveKey: createProjectKeyResolver({
    cache,
    lookup: (key) => resolveProjectKey(database, key),
    ttlMs: environment.INGEST_KEY_CACHE_MS,
    missingTtlMs: environment.INGEST_KEY_NEGATIVE_MS,
  }),
  clickhouse,
  redis,
  postgres: postgresClient,
  pipeline,
});
logger.info({ url: server.url.href }, "Listening");

handleShutdown({
  stop: async () => {
    await server.stop();
    await pipeline.stop();
    await clickhouse.close();
    redis.close();
    cache.disconnect();
    await postgresClient.close();
  },
});
