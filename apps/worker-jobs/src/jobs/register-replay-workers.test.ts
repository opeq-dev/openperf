import { afterEach, beforeEach, describe, expect, it, mock, setSystemTime } from "bun:test";

import * as replays from "@openperf/server/replays";
import { replayQueues } from "@openperf/server/replays";
import { createFakeBoss } from "@openperf/server/testing";
import { S3Client } from "bun";

const deleteExpiredReplays = mock<typeof replays.deleteExpiredReplays>();

await mock.module("@openperf/server/replays", () => ({ ...replays, deleteExpiredReplays }));

const { registerReplayWorkers } = await import("./register-replay-workers");

describe("registerReplayWorkers", () => {
  beforeEach(() => {
    deleteExpiredReplays.mockReset();
  });

  afterEach(() => {
    setSystemTime();
  });

  it("should register no worker when no storage is configured", async () => {
    const { boss, getQueues } = createFakeBoss();

    await registerReplayWorkers({ boss, storage: null });

    expect(getQueues()).toEqual([]);
  });

  it("should delete replays expired by now when a cleanup job runs", async () => {
    setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const storage = new S3Client({ bucket: "replays" });
    const { boss, runJob } = createFakeBoss();
    await registerReplayWorkers({ boss, storage });

    await runJob(replayQueues.cleanup);

    expect(deleteExpiredReplays).toHaveBeenCalledWith({
      nowMs: Date.parse("2026-01-01T00:00:00Z"),
      storage,
    });
  });
});
