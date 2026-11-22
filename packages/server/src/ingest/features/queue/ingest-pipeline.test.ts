import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { ClickhouseConnection } from "../../../platform/clickhouse";
import { ingestEnvSchema } from "../../config";
import { createDrainer } from "./create-drainer";
import { IngestPipeline } from "./ingest-pipeline";

const drainer = vi.hoisted(() => ({ start: vi.fn<() => void>() }));

vi.mock("./create-drainer", () => ({ createDrainer: vi.fn<() => typeof drainer>(() => drainer) }));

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
    redis: { send: vi.fn<(command: string, args: readonly string[]) => Promise<unknown>>() },
  });

const serialize = (row: Record<string, unknown>) => row;

describe("IngestPipeline", () => {
  beforeEach(() => {
    vi.mocked(createDrainer).mockClear();
    drainer.start.mockClear();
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
    expect(vi.mocked(createDrainer).mock.lastCall?.[0].tables).toEqual(["logs", "spans"]);
  });
});
