import { afterEach, describe, expect, it, vi } from "bun:test";

import { ClickhouseConnection } from "../../../platform/clickhouse";
import { drainLeftoverQueues } from "./drain-leftover-queues";
import { Drainer } from "./drainer";

const connection = new ClickhouseConnection({
  url: "http://localhost:8123",
  database: "openperf",
  username: "default",
  password: "",
  limits: { externalGroupByBytes: 1, externalSortBytes: 1, maxExecutionTime: 1, maxMemoryUsage: 1 },
});

const redis = { send: () => Promise.resolve(0) };

describe("drainLeftoverQueues", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should stop the drainer once every leftover queue is empty and ignore transient stats failures", async () => {
    vi.spyOn(Drainer.prototype, "start").mockImplementation(() => undefined);
    const stop = vi.spyOn(Drainer.prototype, "stop").mockResolvedValue(undefined);
    const stats = vi
      .spyOn(Drainer.prototype, "stats")
      .mockRejectedValueOnce(new Error("redis down"))
      .mockResolvedValue({
        dead: 0,
        deadBytes: 0,
        deadFull: false,
        dropped: 0,
        inFlight: 0,
        lagMs: 0,
        memoryMaxBytes: 0,
        memoryUsedBytes: 0,
        pausedMs: 0,
        pauses: 0,
        pending: 0,
        prepareTimeouts: 0,
        retry: 0,
        written: 0,
        writtenBytes: 0,
      });

    const handle = drainLeftoverQueues({
      connection,
      redis,
      tables: ["logs"],
      checkMs: 5,
    });

    for (let attempt = 0; attempt < 50 && stop.mock.calls.length === 0; attempt += 1) {
      await Bun.sleep(5);
    }

    expect(stats.mock.calls.length).toBeGreaterThanOrEqual(2);
    expect(stop).toHaveBeenCalledTimes(1);
    await handle.stop();
  });
});
