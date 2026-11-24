import { beforeEach, describe, expect, it, mock } from "bun:test";

import { ClickhouseConnection } from "../../../platform/clickhouse";
import { ingestEnvSchema } from "../../config";
import type { createDrainer as createDrainerFn } from "./create-drainer";

const drainer = {
  start: mock<() => void>(),
  stop: mock<() => Promise<void>>(() => Promise.resolve()),
  stats: mock(() => Promise.resolve({ pending: 3 })),
};
const createDrainer = mock<(...args: Parameters<typeof createDrainerFn>) => typeof drainer>(
  () => drainer,
);

await mock.module("./create-drainer", () => ({ createDrainer }));

const { IngestPipeline } = await import("./ingest-pipeline");

const createPipeline = () =>
  new IngestPipeline({
    config: ingestEnvSchema.parse({}),
    connection: new ClickhouseConnection({
      url: "http://localhost:8123",
      database: "openperf",
      username: "default",
      password: "",
      limits: {
        externalGroupByBytes: 1,
        externalSortBytes: 1,
        maxExecutionTime: 1,
        maxMemoryUsage: 1,
      },
    }),
    redis: { send: mock<(command: string, args: readonly string[]) => Promise<unknown>>() },
  });

const serialize = (row: Record<string, unknown>) => row;

describe("IngestPipeline", () => {
  beforeEach(() => {
    createDrainer.mockClear();
    drainer.start.mockClear();
    drainer.stop.mockClear();
  });

  it.each([{ method: "register" as const }, { method: "registerUndrained" as const }])(
    "should throw when calling $method after start",
    ({ method }) => {
      const pipeline = createPipeline();
      pipeline.start();
      expect(() => pipeline[method]("logs", serialize)).toThrow(
        "Register tables before starting the pipeline",
      );
    },
  );

  it("should throw when reading stats before start", () => {
    expect(() => createPipeline().stats()).toThrow("Start the pipeline before reading its stats");
  });

  it("should create and start one drainer when started twice", () => {
    const pipeline = createPipeline();
    pipeline.start();
    pipeline.start();
    expect(createDrainer).toHaveBeenCalledTimes(1);
    expect(drainer.start).toHaveBeenCalledTimes(1);
  });

  it("should drain only tables registered as drained", () => {
    const pipeline = createPipeline();
    pipeline.register("logs", serialize);
    pipeline.registerUndrained("intake", serialize);
    pipeline.register("spans", serialize);
    pipeline.start();
    expect(createDrainer.mock.lastCall?.[0].tables).toEqual(["logs", "spans"]);
  });

  it("should read the stats of the started drainer", async () => {
    const pipeline = createPipeline();
    pipeline.start();
    const stats: unknown = await pipeline.stats();
    expect(stats).toEqual({ pending: 3 });
  });

  it.each([
    { started: true, stops: 1 },
    { started: false, stops: 0 },
  ])(
    "should stop the drainer $stops time(s) when started is $started",
    async ({ started, stops }) => {
      const pipeline = createPipeline();
      if (started) {
        pipeline.start();
      }
      await pipeline.stop();
      expect(drainer.stop).toHaveBeenCalledTimes(stops);
    },
  );
});
