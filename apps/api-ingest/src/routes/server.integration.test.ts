import { RateLimiter } from "@openperf/server/http";
import { ingestEnvSchema, IngestPipeline } from "@openperf/server/ingest";
import { DEFAULT_OTLP_LIMITS } from "@openperf/server/otlp";
import { createTestClickhouse } from "@openperf/server/testing";
import { RedisClient } from "bun";
import { afterAll, describe, expect, it, vi } from "vite-plus/test";

import { ErrorDeduplicator } from "../idempotency/error-deduplicator";
import { IngestDeduplicator } from "../idempotency/ingest-deduplicator";
import { IngestService } from "../ingest/ingest.service";
import { TEST_INGEST_CLICKHOUSE_DATABASE, TEST_INGEST_REDIS_URL } from "../testing/constants";
import { createServer } from "./server";

vi.mock("../config/environment", () => ({
  environment: { OTLP_MAX_BODY_BYTES: 1_048_576, PORT: 0, TRUSTED_PROXIES: "loopback" },
}));

const redis = new RedisClient(TEST_INGEST_REDIS_URL);
const clickhouse = createTestClickhouse(TEST_INGEST_CLICKHOUSE_DATABASE);
const pipeline = new IngestPipeline({
  connection: clickhouse,
  redis,
  config: ingestEnvSchema.parse({}),
});
const limiter = new RateLimiter({ redis, prefix: "test", limit: 0, windowMs: 60_000 });
const server = createServer({
  clickhouse: { ping: () => Promise.reject(new Error("clickhouse is down")) },
  deduplicator: new IngestDeduplicator({ redis, windowMs: 900_000 }),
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
});
