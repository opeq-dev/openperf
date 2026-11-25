import { afterAll, describe, expect, it } from "bun:test";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { createCache } from "@openperf/server/cache";
import { ClickhouseConnection } from "@openperf/server/clickhouse";
import { RateLimiter } from "@openperf/server/http";
import {
  createProjectKeyResolver,
  ERROR_INTAKE_TABLE,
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

import { ErrorDeduplicator } from "../idempotency/error-deduplicator";
import { IngestService } from "../ingest/ingest-service";
import {
  TEST_INGEST_CLICKHOUSE_DATABASE,
  TEST_INGEST_DATABASE_URL,
  TEST_INGEST_REDIS_URL,
} from "../testing/constants";
import { otlpRoute } from "./otlp-route";

const { client, database } = createTestDatabase(TEST_INGEST_DATABASE_URL);
const redis = new RedisClient(TEST_INGEST_REDIS_URL);
const clickhouse = createTestClickhouse(TEST_INGEST_CLICKHOUSE_DATABASE);

const createPipeline = (connection: ClickhouseConnection, directory: string) =>
  new IngestPipeline({
    connection,
    redis,
    idempotencyWindowMs: 900_000,
    journalDir: directory,
    journalMaxBytes: 8_589_934_592,
    projectBytesPerMinute: 0,
    exportLingerMs: 0,
    drainIdleMs: 10,
  });

const createTracesRoute = (ingestPipeline: IngestPipeline) =>
  otlpRoute(
    {
      deduplicates: true,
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

const createJournal = () => mkdtemp(join(tmpdir(), "openperf-journal-"));

const pipeline = createPipeline(clickhouse, await createJournal());
const traces = createTracesRoute(pipeline);

pipeline.startExporter();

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

const queueLength = async () =>
  Number(await redis.send("LLEN", [`ingest:queue:${ERROR_INTAKE_TABLE}`]));

const waitForQueue = async (length: number) => {
  for (let attempt = 0; attempt < 100 && (await queueLength()) < length; attempt += 1) {
    await Bun.sleep(50);
  }

  return queueLength();
};

describe("OTLP traces endpoint", () => {
  it("should land the spans of a project in clickhouse and queue its error", async () => {
    const projectId = await insertTestProject(database);
    const traceId = randomTraceId();
    const before = await queueLength();
    expect((await send(projectId, buildTraces(traceId))).status).toBe(200);
    expect(await waitForSpans(traceId)).toEqual([{ project_id: projectId, name: "GET /checkout" }]);
    expect(await waitForQueue(before + 1)).toBe(before + 1);
  });

  it("should reject the key of a demo project", async () => {
    const projectId = await insertTestProject(database);
    await client`UPDATE project SET demo = 'ready' WHERE id = ${projectId}`;
    expect((await send(projectId, buildTraces(randomTraceId()))).status).toBe(401);
  });

  it("should store a repeated body only once", async () => {
    const projectId = await insertTestProject(database);
    const [traceId, laterTraceId] = [randomTraceId(), randomTraceId()];
    const body = buildTraces(traceId);
    const before = await queueLength();
    expect((await send(projectId, body)).status).toBe(200);
    expect((await send(projectId, body)).status).toBe(200);
    expect((await send(projectId, buildTraces(laterTraceId))).status).toBe(200);
    expect(await waitForSpans(laterTraceId)).toHaveLength(1);
    expect(await waitForSpans(traceId)).toHaveLength(1);
    expect(await waitForQueue(before + 2)).toBe(before + 2);
  });

  it("should accept spans while ClickHouse is unreachable and land them after a restart", async () => {
    const projectId = await insertTestProject(database);
    const traceId = randomTraceId();
    const directory = await createJournal();
    const unreachable = new ClickhouseConnection({
      url: "http://127.0.0.1:1",
      database: TEST_INGEST_CLICKHOUSE_DATABASE,
      username: "default",
      password: "",
      limits: {
        externalGroupByBytes: 1,
        externalSortBytes: 1,
        maxExecutionTime: 1,
        maxMemoryUsage: 1,
      },
    });
    const stopped = createPipeline(unreachable, directory);
    const route = createTracesRoute(stopped);
    stopped.startExporter();
    expect((await createSender(route)(projectId, buildTraces(traceId))).status).toBe(200);
    await Bun.sleep(100);
    expect((await stopped.stats()).pendingBytes).toBeGreaterThan(0);
    await stopped.stop();
    await unreachable.close();

    const restarted = createPipeline(clickhouse, directory);
    createTracesRoute(restarted);
    restarted.startExporter();

    try {
      expect(await waitForSpans(traceId)).toHaveLength(1);
    } finally {
      await restarted.stop();
    }
  });
});
