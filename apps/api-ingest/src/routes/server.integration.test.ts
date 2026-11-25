import { afterAll, describe, expect, it, mock } from "bun:test";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { RateLimiter } from "@openperf/server/http";
import { IngestPipeline } from "@openperf/server/ingest";
import { DEFAULT_OTLP_LIMITS } from "@openperf/server/otlp";
import { createTestClickhouse } from "@openperf/server/testing";
import { RedisClient } from "bun";

import { ErrorDeduplicator } from "../idempotency/error-deduplicator";
import { IngestService } from "../ingest/ingest-service";
import { TEST_INGEST_CLICKHOUSE_DATABASE, TEST_INGEST_REDIS_URL } from "../testing/constants";

await mock.module("../config/environment", () => ({
  environment: {
    PORT: 0,
    TRUSTED_PROXIES: "loopback",
  },
}));

const { createServer } = await import("./server");

const redis = new RedisClient(TEST_INGEST_REDIS_URL);
const clickhouse = createTestClickhouse(TEST_INGEST_CLICKHOUSE_DATABASE);
const pipeline = new IngestPipeline({
  connection: clickhouse,
  redis,
  idempotencyWindowMs: 900_000,
  journalDir: await mkdtemp(join(tmpdir(), "openperf-journal-")),
  journalMaxBytes: 8_589_934_592,
  projectBytesPerMinute: 0,
});
const limiter = new RateLimiter({ redis, prefix: "test", limit: 0, windowMs: 60_000 });
const server = createServer({
  clickhouse: { ping: () => Promise.reject(new Error("clickhouse is down")) },
  deduplicates: true,
  ingest: new IngestService({
    errorDeduplicator: new ErrorDeduplicator({ redis, windowMs: 900_000 }),
    limits: DEFAULT_OTLP_LIMITS,
    pipeline,
  }),
  ipLimiter: limiter,
  limiter,
  pipeline,
  postgres: () => Promise.reject(new Error("postgres is down")),
  redis,
  replayLimiter: limiter,
  replayRateLimiter: limiter,
  resolveKey: () => Promise.resolve(null),
  storage: null,
});

afterAll(async () => {
  await server.stop(true);
  redis.close();
  await clickhouse.close();
});

describe("ingest server", () => {
  it("should report ready when Redis is up and PostgreSQL and ClickHouse are down", async () => {
    const response = await fetch(new URL("/healthz", server.url));

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      clickhouse: false,
      postgres: false,
      redis: true,
      status: "ok",
    });
  });

  it("should answer 404 when the path is unknown", async () => {
    const response = await fetch(new URL("/v1/metrics", server.url), { method: "POST" });

    expect(response.status).toBe(404);
  });

  it.each([{ path: "/v1/logs" }, { path: "/v1/traces" }])(
    "should answer a CORS preflight on $path",
    async ({ path }) => {
      const response = await fetch(new URL(path, server.url), {
        headers: { origin: "https://shop.test", "access-control-request-method": "POST" },
        method: "OPTIONS",
      });

      expect(response.status).toBe(204);
      expect(response.headers.get("access-control-allow-methods")).toBe("POST, OPTIONS");
    },
  );

  it("should isolate replay project rate limits from OTLP logs and traces", async () => {
    const projectId = crypto.randomUUID();
    const isolatedServer = createServer({
      clickhouse: { ping: () => Promise.resolve() },
      deduplicates: false,
      ingest: {
        ingestLogs: () => Promise.resolve({ rejectedLogRecords: 0 }),
        ingestReplay: () => Promise.resolve(),
        ingestTraces: () => Promise.resolve({ rejectedSpans: 0 }),
      },
      ipLimiter: limiter,
      limiter: new RateLimiter({ redis, prefix: "test:otlp", limit: 1, windowMs: 60_000 }),
      pipeline,
      postgres: () => Promise.resolve(),
      redis,
      replayLimiter: limiter,
      replayRateLimiter: new RateLimiter({
        redis,
        prefix: "test:replay",
        limit: 1,
        windowMs: 60_000,
      }),
      resolveKey: () => {
        return Promise.resolve({
          allowedOrigins: [],
          filteredQueryParams: null,
          inboundFilters: [],
          projectId,
        });
      },
      storage: { write: () => Promise.resolve(0) },
    });

    try {
      const send = (path: string, body: string) => {
        return fetch(new URL(path, isolatedServer.url), {
          body,
          headers: { authorization: "Bearer opf_test" },
          method: "POST",
        });
      };

      expect((await send("/v1/replays", "segment")).status).toBe(204);
      expect((await send("/v1/replays", "segment")).status).toBe(429);

      expect((await send("/v1/logs", "{}")).status).toBe(200);
      expect((await send("/v1/traces", "{}")).status).toBe(429);
    } finally {
      await isolatedServer.stop(true);
    }
  });
});
