import { afterAll, describe, expect, it } from "bun:test";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { z } from "zod";

import { buildTestLogRow, createTestClickhouse, createTestRedis } from "../../../testing";
import { appendBatch } from "../queue";
import { IngestPipeline } from "./ingest-pipeline";

const redis = createTestRedis();
const clickhouse = createTestClickhouse();
const pipelines: IngestPipeline[] = [];

afterAll(async () => {
  await Promise.all(pipelines.map((pipeline) => pipeline.stop()));
  redis.close();
  await clickhouse.close();
});

const createPipeline = async () => {
  const pipeline = new IngestPipeline({
    connection: clickhouse,
    redis,
    idempotencyWindowMs: 60_000,
    journalDir: await mkdtemp(join(tmpdir(), "openperf-journal-")),
    journalMaxBytes: 8_589_934_592,
    projectBytesPerMinute: 0,
    exportLingerMs: 0,
    drainIdleMs: 10,
  });

  pipelines.push(pipeline);

  return pipeline;
};

const serialize = (row: Record<string, unknown>) => row;

const waitFor = async <T>(read: () => Promise<T[]>) => {
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const rows = await read();

    if (rows.length > 0) {
      return rows;
    }

    await Bun.sleep(25);
  }

  return [];
};

const readLogs = (projectId: string) =>
  clickhouse.read<{ id: string }>(
    "SELECT id FROM logs WHERE project_id = {projectId:String} ORDER BY id",
    { projectId },
  );

describe("IngestPipeline", () => {
  it("should land appended rows in their ClickHouse table and report them as written", async () => {
    const pipeline = await createPipeline();
    const logs = pipeline.register("logs", serialize);
    const projectId = crypto.randomUUID();
    await pipeline.append({
      projectId,
      batches: [
        logs.batch([
          buildTestLogRow({ project_id: projectId, id: "1" }),
          buildTestLogRow({ project_id: projectId, id: "2" }),
        ]),
      ],
    });
    expect(await pipeline.stats()).toMatchObject({ written: 0, dropped: 0 });
    expect((await pipeline.stats()).pendingBytes).toBeGreaterThan(0);
    pipeline.startExporter();
    expect(await waitFor(() => readLogs(projectId))).toEqual([{ id: "1" }, { id: "2" }]);
    expect(
      await waitFor(async () => [await pipeline.stats()].filter((stats) => stats.written > 0)),
    ).toMatchObject([{ pendingBytes: 0, written: 2, lagMs: 0 }]);
  });

  it("should store a request once when it is sent again with the same key", async () => {
    const pipeline = await createPipeline();
    const logs = pipeline.register("logs", serialize);
    const projectId = crypto.randomUUID();
    const key = crypto.getRandomValues(new Uint8Array(8));
    const send = (id: string, requestKey?: Uint8Array) =>
      pipeline.append({
        projectId,
        key: requestKey,
        batches: [logs.batch([buildTestLogRow({ project_id: projectId, id })])],
      });
    await send("1", key);
    await send("retry", key);
    await send("2");
    pipeline.startExporter();
    expect(await waitFor(() => readLogs(projectId))).toEqual([{ id: "1" }, { id: "2" }]);
  });

  it("should queue the rows of a queued table for its worker", async () => {
    const pipeline = await createPipeline();
    const table = crypto.randomUUID();
    const intake = pipeline.registerQueued(table, serialize);
    await pipeline.append({
      projectId: crypto.randomUUID(),
      batches: [intake.batch([{ id: "1" }, { id: "2" }])],
    });
    pipeline.startExporter();
    const [entry = ""] = await waitFor(async () =>
      z.array(z.string()).parse(await redis.send("LRANGE", [`ingest:queue:${table}`, "0", "-1"])),
    );
    expect(JSON.parse(entry)).toMatchObject({ rows: [{ id: "1" }, { id: "2" }] });
  });

  it("should drain rows that were queued in Redis before the journal", async () => {
    const pipeline = await createPipeline();
    const projectId = crypto.randomUUID();
    pipeline.register("logs", serialize);
    await appendBatch({
      redis,
      queueLimit: 10_000,
      memoryLimitRatio: 0.9,
      token: crypto.randomUUID(),
      items: [
        {
          table: "logs",
          entry: JSON.stringify({
            enqueuedAt: Date.now(),
            rows: [buildTestLogRow({ project_id: projectId, id: "old" })],
          }),
        },
      ],
    });
    pipeline.startExporter();
    expect(await waitFor(() => readLogs(projectId))).toEqual([{ id: "old" }]);
  });

  it("should refuse a table registered after the exporter started", async () => {
    const pipeline = await createPipeline();
    pipeline.startExporter();
    pipeline.startExporter();
    expect(() => pipeline.register("logs", serialize)).toThrow(
      "Register tables before starting the exporter",
    );
  });

  it("should require a ClickHouse connection when exporting stored tables", async () => {
    const pipeline = new IngestPipeline({
      redis,
      idempotencyWindowMs: 60_000,
      journalDir: await mkdtemp(join(tmpdir(), "openperf-journal-")),
      journalMaxBytes: 8_589_934_592,
      projectBytesPerMinute: 0,
    });
    pipelines.push(pipeline);
    pipeline.registerExport("logs");
    expect(() => pipeline.startExporter()).toThrow(
      "ClickHouse connection is required to export stored tables",
    );
  });
});
