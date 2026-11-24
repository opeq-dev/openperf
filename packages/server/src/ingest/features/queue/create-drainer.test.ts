import { afterEach, describe, expect, it, vi } from "bun:test";

import { ClickhouseConnection } from "../../../platform/clickhouse";
import { ingestEnvSchema } from "../../config";
import { createDrainer } from "./create-drainer";
import type { PreparedRows } from "./drainer";
import { DurableQueue } from "./durable-queue";

const connection = new ClickhouseConnection({
  url: "http://localhost:8123",
  database: "openperf",
  username: "default",
  password: "",
  limits: { externalGroupByBytes: 1, externalSortBytes: 1, maxExecutionTime: 1, maxMemoryUsage: 1 },
});

const redis = {
  send: () => Promise.resolve("# Memory\r\nused_memory:1\r\nmaxmemory:1000\r\n"),
};

describe("createDrainer", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should give up preparing a batch after the given timeout", async () => {
    vi.spyOn(DurableQueue.prototype, "claim").mockResolvedValueOnce({
      id: "batch",
      owner: "worker",
      rejections: 0,
      landed: [],
      entries: [JSON.stringify({ enqueuedAt: 0, rows: [{ id: "1" }] })],
    });
    vi.spyOn(DurableQueue.prototype, "settle").mockResolvedValue("settled");
    vi.spyOn(DurableQueue.prototype, "stats").mockResolvedValue({
      pending: 0,
      retry: 0,
      dead: 0,
      deadBytes: 0,
      inFlight: 0,
      oldestEnqueuedAt: undefined,
    });
    const drainer = createDrainer({
      config: ingestEnvSchema.parse({}),
      connection,
      redis,
      tables: ["intake"],
      prepareTimeoutMs: 5,
      prepare: () => Promise.withResolvers<readonly PreparedRows[]>().promise,
    });

    await drainer.drainOnce();

    expect(await drainer.stats()).toMatchObject({ prepareTimeouts: 1 });
  });
});
