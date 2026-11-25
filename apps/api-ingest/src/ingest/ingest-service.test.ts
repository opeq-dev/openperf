import { describe, expect, it, vi } from "bun:test";

import {
  ERROR_INTAKE_TABLE,
  type IngestPipeline,
  IngestQueueFullError,
} from "@openperf/server/ingest";
import { logger, withLogContext } from "@openperf/server/logging";
import { recordLogs } from "@openperf/server/logging/testing";
import { DEFAULT_OTLP_LIMITS } from "@openperf/server/otlp";
import { REPLAY_SEGMENTS_TABLE } from "@openperf/server/replays";
import { inboundFilters } from "@openperf/shared";
import { ATTR_CLIENT_ADDRESS } from "@openperf/shared/attributes";

import { ErrorDeduplicator } from "../idempotency/error-deduplicator";
import { createMemoryRedis } from "../testing/create-memory-redis";
import { IngestService } from "./ingest-service";

const nowNanos = BigInt(Date.now()) * 1_000_000n;

const encodeJson = (value: unknown) => new TextEncoder().encode(JSON.stringify(value));

const register = <Row>(
  table: string,
  serialize: (row: Row, projectId: string) => Record<string, unknown>,
) => {
  return {
    table,
    batch: (rows: readonly Row[]) => ({
      table,
      count: rows.length,
      write: (projectId: string, emit: (row: Record<string, unknown>) => void) => {
        for (const row of rows) {
          emit(serialize(row, projectId));
        }
      },
    }),
  };
};

const createPipeline = (failures: Record<string, Error> = {}) => {
  const queued: { rows: Record<string, unknown>[]; table: string }[] = [];

  const append = vi.fn<IngestPipeline["append"]>(({ batches, projectId }) => {
    const failure = batches.map((batch) => failures[batch.table]).find(Boolean);

    if (failure) {
      return Promise.reject(failure);
    }

    batches.forEach((batch) => {
      const rows: Record<string, unknown>[] = [];
      batch.write(projectId, (row) => rows.push(row));
      queued.push({ table: batch.table, rows });
    });
    return Promise.resolve();
  });

  return { register, registerQueued: register, append, queued };
};

const rowsOf = (pipeline: ReturnType<typeof createPipeline>, table: string) =>
  pipeline.queued.find((batch) => batch.table === table)?.rows ?? [];

const attribute = (key: string, value: string) => ({ key, value: { stringValue: value } });

const context = { clientAddress: "203.0.113.7", userAgent: "Mozilla/5.0" };

const traces = {
  resourceSpans: [
    {
      resource: { attributes: [attribute("service.name", "checkout")] },
      scopeSpans: [
        {
          spans: [
            {
              traceId: "0af7651916cd43dd8448eb211c80319c",
              spanId: "b7ad6b7169203331",
              name: "GET /cart",
              kind: 2,
              startTimeUnixNano: String(nowNanos),
              endTimeUnixNano: String(nowNanos + 1_000_000_000n),
              status: { code: 2 },
              events: [
                {
                  name: "exception",
                  timeUnixNano: String(nowNanos + 500_000_000n),
                  attributes: [
                    attribute("exception.type", "TypeError"),
                    attribute("exception.message", "boom"),
                  ],
                },
              ],
            },
            {
              traceId: "0af7651916cd43dd8448eb211c80319c",
              spanId: "0000000000000000",
              name: "invalid",
              startTimeUnixNano: String(nowNanos),
              endTimeUnixNano: String(nowNanos + 1_000_000_000n),
            },
          ],
        },
      ],
    },
  ],
};

const createService = (pipeline: ReturnType<typeof createPipeline>) =>
  new IngestService({
    pipeline,
    limits: DEFAULT_OTLP_LIMITS,
    errorDeduplicator: new ErrorDeduplicator({ redis: createMemoryRedis(), windowMs: 900_000 }),
  });

const errorRowsOf = (pipeline: ReturnType<typeof createPipeline>) =>
  pipeline.queued
    .filter((batch) => batch.table === ERROR_INTAKE_TABLE)
    .flatMap((batch) => batch.rows);

const ingestTraces = async (pipeline = createPipeline(), service = createService(pipeline)) => {
  const result = await service.ingestTraces({
    projectId: "p1",
    filteredQueryParams: null,
    inboundFilters: [...inboundFilters],
    body: encodeJson(traces),
    contentType: "application/json",
    context,
  });
  return { pipeline, result };
};

const exceptionLogs = {
  resourceLogs: [
    {
      resource: { attributes: [attribute("service.name", "checkout")] },
      scopeLogs: [
        {
          logRecords: [
            {
              timeUnixNano: String(nowNanos + 500_000_000n),
              severityNumber: 17,
              traceId: "0af7651916cd43dd8448eb211c80319c",
              spanId: "b7ad6b7169203331",
              body: { stringValue: "request failed" },
              attributes: [
                attribute("exception.type", "TypeError"),
                attribute("exception.message", "boom"),
              ],
            },
          ],
        },
      ],
    },
  ],
};

describe("IngestService", () => {
  it("should keep valid spans with the project and their segment", async () => {
    const { pipeline, result } = await ingestTraces();
    expect(result).toEqual({ rejectedSpans: 1 });
    expect(pipeline.append).toHaveBeenCalledWith(expect.objectContaining({ projectId: "p1" }));
    expect(rowsOf(pipeline, "spans")).toMatchObject([
      {
        project_id: "p1",
        span_id: "b7ad6b7169203331",
        segment_id: "b7ad6b7169203331",
      },
    ]);
  });

  it("should queue span errors with the project and the request context", async () => {
    const { pipeline } = await ingestTraces();
    const [error] = rowsOf(pipeline, ERROR_INTAKE_TABLE);
    expect(error).toMatchObject({ projectId: "p1", type: "TypeError", message: "boom" });
    expect(error?.attributes).toMatchObject({ [ATTR_CLIENT_ADDRESS]: "203.0.113.7" });
  });

  it.each([
    { full: ERROR_INTAKE_TABLE, kept: "spans" },
    { full: "spans", kept: ERROR_INTAKE_TABLE },
  ])("should queue no $kept rows when the $full queue is full", async ({ full, kept }) => {
    const pipeline = createPipeline({ [full]: new IngestQueueFullError() });
    await expect(ingestTraces(pipeline)).rejects.toBeInstanceOf(IngestQueueFullError);
    expect(rowsOf(pipeline, kept)).toEqual([]);
  });

  it("should count a log record dated outside the accepted window and queue the rest", async () => {
    const pipeline = createPipeline();
    const result = await createService(pipeline).ingestLogs({
      projectId: "p1",
      filteredQueryParams: null,
      inboundFilters: [...inboundFilters],
      body: encodeJson({
        resourceLogs: [
          {
            scopeLogs: [
              {
                logRecords: [
                  { timeUnixNano: String(nowNanos), body: { stringValue: "fresh" } },
                  {
                    timeUnixNano: String(nowNanos - 8n * 86_400n * 1_000_000_000n),
                    body: { stringValue: "stale" },
                  },
                ],
              },
            ],
          },
        ],
      }),
      contentType: "application/json",
      context,
    });
    expect(result).toEqual({ rejectedLogRecords: 1 });
    expect(rowsOf(pipeline, "logs")).toMatchObject([{ project_id: "p1", body: "fresh" }]);
  });

  it("should queue an error reported by both a span and a log once", async () => {
    const pipeline = createPipeline();
    const service = createService(pipeline);
    await ingestTraces(pipeline, service);
    await service.ingestLogs({
      projectId: "p1",
      filteredQueryParams: null,
      inboundFilters: [...inboundFilters],
      body: encodeJson(exceptionLogs),
      contentType: "application/json",
      context,
    });
    expect(errorRowsOf(pipeline)).toMatchObject([{ type: "TypeError" }]);
  });

  it("should queue an error again once the queue rejected its first attempt", async () => {
    const pipeline = createPipeline();
    const service = createService(pipeline);
    pipeline.append.mockRejectedValueOnce(new IngestQueueFullError());
    await expect(ingestTraces(pipeline, service)).rejects.toBeInstanceOf(IngestQueueFullError);
    await ingestTraces(pipeline, service);
    expect(errorRowsOf(pipeline)).toHaveLength(1);
  });

  it.each([
    {
      signal: "logs",
      ingest: (service: IngestService) => {
        return service.ingestLogs({
          projectId: "p1",
          filteredQueryParams: null,
          inboundFilters: [...inboundFilters],
          body: encodeJson({
            resourceLogs: [
              {
                resource: { attributes: [attribute("telemetry.sdk.language", "webjs")] },
                scopeLogs: [
                  {
                    logRecords: [
                      {
                        timeUnixNano: String(nowNanos),
                        body: { stringValue: "Script error." },
                        attributes: [attribute("exception.message", "Script error.")],
                      },
                    ],
                  },
                ],
              },
            ],
          }),
          contentType: "application/json",
          context,
        });
      },
    },
    {
      signal: "traces",
      ingest: (service: IngestService) => {
        return service.ingestTraces({
          projectId: "p1",
          filteredQueryParams: null,
          inboundFilters: [...inboundFilters],
          body: encodeJson({
            resourceSpans: [
              {
                resource: { attributes: [attribute("telemetry.sdk.language", "webjs")] },
                scopeSpans: [
                  {
                    spans: [
                      {
                        traceId: "0af7651916cd43dd8448eb211c80319c",
                        spanId: "b7ad6b7169203331",
                        name: "pageload",
                        kind: 1,
                        startTimeUnixNano: String(nowNanos),
                        endTimeUnixNano: String(nowNanos + 1000n),
                        events: [
                          {
                            name: "exception",
                            timeUnixNano: String(nowNanos),
                            attributes: [attribute("exception.message", "Script error.")],
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          }),
          contentType: "application/json",
          context,
        });
      },
    },
  ])(
    "should queue no error for browser noise in $signal and note it in the request log",
    async ({ ingest }) => {
      const readLogs = recordLogs();
      const pipeline = createPipeline();

      await withLogContext({ requestId: "r1" }, async () => {
        await ingest(createService(pipeline));
        logger.info("Request ended");
      });

      expect(errorRowsOf(pipeline)).toEqual([]);
      expect(readLogs().at(-1)).toMatchObject({ noiseErrors: 1 });
    },
  );

  it("should store a replay segment and queue its row in the replay table", async () => {
    const pipeline = createPipeline();
    const write = vi.fn<(key: string, payload: Uint8Array) => Promise<number>>(() => {
      return Promise.resolve(0);
    });
    const header = {
      activeMs: 1500,
      clicks: 2,
      endedAt: Date.now() - 1000,
      errors: 0,
      segment: 0,
      sessionId: "a".repeat(32),
      startedAt: Date.now() - 6000,
      url: "https://shop.test/cart",
      viewport: { height: 900, width: 1440 },
    };

    await createService(pipeline).ingestReplay({
      body: new Uint8Array(
        Buffer.concat([
          Buffer.from(`${JSON.stringify(header)}\n`),
          Bun.gzipSync(JSON.stringify([{ type: 4 }])),
        ]),
      ),
      context,
      filteredQueryParams: null,
      projectId: "project-1",
      storage: { write },
    });

    expect(write).toHaveBeenCalledOnce();
    expect(rowsOf(pipeline, REPLAY_SEGMENTS_TABLE)).toEqual([
      expect.objectContaining({ project_id: "project-1", session_id: "a".repeat(32), segment: 0 }),
    ]);
  });
});
