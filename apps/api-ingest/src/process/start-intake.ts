import { createCache } from "@openperf/server/cache";
import { handleShutdown } from "@openperf/server/health";
import { BufferedRateLimiter, RateLimiter } from "@openperf/server/http";
import {
  createProjectKeyResolver,
  IngestPipeline,
  resolveProjectKey,
} from "@openperf/server/ingest";
import { logger } from "@openperf/server/logging";
import { DEFAULT_OTLP_LIMITS } from "@openperf/server/otlp";
import { createDatabase } from "@openperf/server/postgres";
import { createObjectStorage } from "@openperf/server/storage";
import { RedisClient } from "bun";

import {
  AUTH_FAIL_RATE_LIMIT_PER_MINUTE,
  DATABASE_MAX_CONNECTIONS,
  IDEMPOTENCY_WINDOW_MS,
  KEY_CACHE_MS,
  KEY_NEGATIVE_MS,
  PROJECT_BYTES_PER_REQUEST,
  REPLAY_MIN_BYTES_PER_MINUTE,
  REPLAY_RATE_LIMIT_MULTIPLIER,
} from "../config/constants";
import { environment } from "../config/environment";
import { ErrorDeduplicator } from "../idempotency/error-deduplicator";
import { IngestService } from "../ingest/ingest-service";
import { createServer } from "../routes/server";

interface StartIntakeParams {
  role?: string | undefined;
  worker?: string | undefined;
}

const createClickhousePing = (url: string) => {
  const target = new URL("/ping", url);

  return {
    ping: async (signal: AbortSignal) => {
      const response = await fetch(target, { signal });
      await response.body?.cancel();

      if (!response.ok) {
        throw new Error(`ClickHouse health check failed: ${response.status}`);
      }
    },
  };
};

interface CreateLimitersParams {
  projectBytesPerMinute: number;
  rateLimit: number;
  redis: RedisClient;
}

const createLimiters = ({ projectBytesPerMinute, rateLimit, redis }: CreateLimitersParams) => ({
  limiter: new BufferedRateLimiter({
    redis,
    prefix: "ingest:ratelimit",
    limit: rateLimit,
    windowMs: 60_000,
  }),
  ipLimiter: new BufferedRateLimiter({
    redis,
    prefix: "ingest:ratelimit",
    limit: rateLimit,
    windowMs: 60_000,
  }),
  authFailLimiter: new BufferedRateLimiter({
    redis,
    prefix: "ingest:authfail",
    limit: AUTH_FAIL_RATE_LIMIT_PER_MINUTE,
    windowMs: 60_000,
  }),
  replayRateLimiter: new RateLimiter({
    redis,
    prefix: "ingest:replay-ratelimit",
    limit: rateLimit * REPLAY_RATE_LIMIT_MULTIPLIER,
    windowMs: 60_000,
  }),
  replayLimiter: new RateLimiter({
    redis,
    prefix: "ingest:replay-bytes",
    limit:
      rateLimit === 0
        ? 0
        : Math.max(REPLAY_MIN_BYTES_PER_MINUTE, Math.floor(projectBytesPerMinute / 2)),
    windowMs: 60_000,
  }),
});

export const startIntake = async ({ role, worker }: StartIntakeParams = {}) => {
  const { client: postgresClient, database } = createDatabase({
    url: environment.DATABASE_URL,
    maxConnections: DATABASE_MAX_CONNECTIONS,
  });
  const redis = new RedisClient(environment.REDIS_STATE_URL);
  const clickhouse =
    role === "intake"
      ? undefined
      : await import("@openperf/server/clickhouse").then(
          ({ ClickhouseConnection, getClickhouseConfig }) =>
            new ClickhouseConnection(getClickhouseConfig(environment)),
        );

  const rateLimit = environment.INGEST_RATE_LIMIT_PER_MINUTE;
  const projectBytesPerMinute = rateLimit * PROJECT_BYTES_PER_REQUEST;

  const pipeline = new IngestPipeline({
    connection: clickhouse,
    redis,
    journalDir: environment.INGEST_JOURNAL_DIR,
    journalMaxBytes: environment.INGEST_JOURNAL_MAX_BYTES,
    projectBytesPerMinute,
    idempotencyWindowMs: IDEMPOTENCY_WINDOW_MS,
    writerId: worker,
  });
  const cache = createCache({
    namespace: "cache",
    redis: { url: environment.REDIS_CACHE_URL },
    l1: { maxBytes: 4 * 1024 * 1024, ttlMs: 5000 },
  });
  const ingest = new IngestService({
    pipeline,
    limits: DEFAULT_OTLP_LIMITS,
    errorDeduplicator: new ErrorDeduplicator({
      redis,
      windowMs: IDEMPOTENCY_WINDOW_MS,
    }),
  });

  if (role !== "intake") {
    pipeline.startExporter();
  }

  const server = createServer({
    ingest,
    deduplicates: true,
    reusePort: role === "intake",
    ...createLimiters({ projectBytesPerMinute, rateLimit, redis }),
    storage: createObjectStorage(environment),
    resolveKey: createProjectKeyResolver({
      cache,
      lookup: (key) => resolveProjectKey(database, key),
      ttlMs: KEY_CACHE_MS,
      missingTtlMs: KEY_NEGATIVE_MS,
    }),
    clickhouse: clickhouse ?? createClickhousePing(environment.CLICKHOUSE_URL),
    redis,
    postgres: postgresClient,
    pipeline,
  });

  logger.info({ url: server.url.href }, "Listening");

  handleShutdown({
    stop: async () => {
      await server.stop();
      await pipeline.stop();
      await clickhouse?.close();
      redis.close();
      cache.disconnect();
      await postgresClient.close();
    },
  });
};
