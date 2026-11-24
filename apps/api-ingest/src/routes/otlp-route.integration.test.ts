import { createCache } from "@openperf/server/cache";
import { RateLimiter } from "@openperf/server/http";
import {
  createProjectKeyResolver,
  ERROR_INTAKE_TABLE,
  ingestEnvSchema,
  IngestPipeline,
  resolveProjectKey,
} from "@openperf/server/ingest";
import { DEFAULT_OTLP_LIMITS } from "@openperf/server/otlp";
import {
  createTestClickhouse,
  createTestDatabase,
  insertTestProject,
} from "@openperf/server/testing";
import { RedisClient } from "bun";
import { afterAll, describe, expect, it } from "vite-plus/test";

import { ErrorDeduplicator } from "../idempotency/error-deduplicator";
import { IngestDeduplicator } from "../idempotency/ingest-deduplicator";
import { IngestService } from "../ingest/ingest.service";
import {
  TEST_INGEST_CLICKHOUSE_DATABASE,
  TEST_INGEST_DATABASE_URL,
  TEST_INGEST_REDIS_URL,
} from "../testing/constants";
import { otlpRoute } from "./otlp-route";

const { client, database } = createTestDatabase(TEST_INGEST_DATABASE_URL);
const redis = new RedisClient(TEST_INGEST_REDIS_URL);
const clickhouse = createTestClickhouse(TEST_INGEST_CLICKHOUSE_DATABASE);
const pipeline = new IngestPipeline({
  connection: clickhouse,
  redis,
  config: ingestEnvSchema.parse({ INGEST_DRAIN_IDLE_MS: 10 }),
});
const createTracesRoute = (ingestPipeline: IngestPipeline) =>
  otlpRoute(
    {
      deduplicator: new IngestDeduplicator({ redis, windowMs: 900_000 }),
      ingest: new IngestService({
        pipeline: ingestPipeline,
        limits: DEFAULT_OTLP_LIMITS,
        errorDeduplicator: new ErrorDeduplicator({ redis, windowMs: 900_000 }),
      }),
      ipLimiter: new RateLimiter({ redis, prefix: "test", limit: 0, windowMs: 60_000 }),
      isTrustedProxy: () => false,
      limiter: new RateLimiter({ redis, prefix: "test", limit: 0, windowMs: 60_000 }),
      resolveKey: createProjectKeyResolver({
        cache: createCache({ namespace: "test" }),
        lookup: (key) => resolveProjectKey(database, key),
        ttlMs: 30_000,
        missingTtlMs: 5000,
      }),
      maxBodyBytes: 1_048_576,
    },
    "traces",
  );

const traces = createTracesRoute(pipeline);

pipeline.start();

afterAll(async () => {
  await pipeline.stop();
  redis.close();
  await Promise.all([client.close(), clickhouse.close()]);
});

const server: Pick<Bun.Server<undefined>, "requestIP"> = {
  requestIP: () => ({ address: "10.0.0.1", family: "IPv4", port: 1 }),
};

const nanos = (date: Date) => `${BigInt(date.getTime()) * 1_000_000n}`;

const buildTraces = (traceId: string) => {
  const start = new Date();

  return JSON.stringify({
    resourceSpans: [
      {
        resource: {
          attributes: [
            { key: "service.name", value: { stringValue: "checkout" } },
            { key: "deployment.environment.name", value: { stringValue: "production" } },
          ],
        },
        scopeSpans: [
          {
            spans: [
              {
                traceId,
                spanId: "eee19b7ec3c1b174",
                name: "GET /checkout",
                kind: 2,
                startTimeUnixNano: nanos(start),
                endTimeUnixNano: nanos(new Date(start.getTime() + 120)),
                attributes: [{ key: "http.request.method", value: { stringValue: "GET" } }],
                status: { code: 2 },
                events: [
                  {
                    name: "exception",
                    timeUnixNano: nanos(start),
                    attributes: [
                      { key: "exception.type", value: { stringValue: "TypeError" } },
                      { key: "exception.message", value: { stringValue: "cart is undefined" } },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  });
};

const createSender = (route: ReturnType<typeof createTracesRoute>) => (key: string, body: string) =>
  route(
    new Request("http://localhost/v1/traces", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body,
    }),
    server,
  );

const send = createSender(traces);

const sendLimited = createSender(
  createTracesRoute(
    new IngestPipeline({
      connection: clickhouse,
      redis,
      config: ingestEnvSchema.parse({ INGEST_QUEUE_LIMIT: 100 }),
    }),
  ),
);

const waitForSpans = async (traceId: string) => {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const rows = await clickhouse.read<{ name: string; project_id: string }>(
      "SELECT project_id, name FROM spans WHERE trace_id = {traceId:String}",
      { traceId },
    );

    if (rows.length > 0) {
      return rows;
    }

    await Bun.sleep(50);
  }

  return [];
};

const randomTraceId = () => crypto.randomUUID().replaceAll("-", "");

const errorQueueKey = `ingest:queue:${ERROR_INTAKE_TABLE}`;
const errorDepthKey = `ingest:depth:${ERROR_INTAKE_TABLE}`;

const queueLength = async () => Number(await redis.send("LLEN", [errorQueueKey]));

describe("OTLP traces endpoint", () => {
  it("should land the spans of a project in clickhouse", async () => {
    const projectId = await insertTestProject(database);
    const traceId = randomTraceId();
    const before = await queueLength();
    expect((await send(projectId, buildTraces(traceId))).status).toBe(200);
    expect(await queueLength()).toBe(before + 1);
    expect(await waitForSpans(traceId)).toEqual([{ project_id: projectId, name: "GET /checkout" }]);
  });

  it("should reject the key of a demo project", async () => {
    const projectId = await insertTestProject(database);
    await client`UPDATE project SET demo = 'ready' WHERE id = ${projectId}`;
    const before = await queueLength();
    expect((await send(projectId, buildTraces(randomTraceId()))).status).toBe(401);
    expect(await queueLength()).toBe(before);
  });

  it("should queue a repeated body only once", async () => {
    const projectId = await insertTestProject(database);
    const body = buildTraces(randomTraceId());
    const before = await queueLength();
    expect((await send(projectId, body)).status).toBe(200);
    expect((await send(projectId, body)).status).toBe(200);
    expect(await queueLength()).toBe(before + 1);
  });

  it("should reject the whole request for a full error queue and land its retry", async () => {
    const projectId = await insertTestProject(database);
    const traceId = randomTraceId();
    const body = buildTraces(traceId);
    const depth = Number(await redis.send("GET", [errorDepthKey]));
    await redis.send("SET", [errorDepthKey, "100"]);

    try {
      const before = await queueLength();
      expect((await sendLimited(projectId, body)).status).toBe(429);
      expect(await queueLength()).toBe(before);
    } finally {
      await redis.send("SET", [errorDepthKey, String(depth)]);
    }

    expect((await send(projectId, body)).status).toBe(200);
    expect(await waitForSpans(traceId)).toHaveLength(1);
  });
});
