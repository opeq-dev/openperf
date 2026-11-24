import { describe, expect, it, mock } from "bun:test";

import * as errors from "@openperf/server/errors";
import { errorQueues } from "@openperf/server/errors";
import { createFakeBoss, createTestClickhouse } from "@openperf/server/testing";

const scheduleErrorQueues = mock<typeof errors.scheduleErrorQueues>();
const syncErrorGroups = mock<typeof errors.syncErrorGroups>();

await mock.module("@openperf/server/errors", () => ({
  ...errors,
  scheduleErrorQueues,
  syncErrorGroups,
}));

const { registerErrorGroupWorkers } = await import("./register-error-group-workers");

describe("registerErrorGroupWorkers", () => {
  it("should schedule the error queues and sync error groups when a sync job runs", async () => {
    const { boss, database, runJob } = createFakeBoss();
    const clickhouse = createTestClickhouse();
    await registerErrorGroupWorkers({ boss, clickhouse, database });

    await runJob(errorQueues.syncGroups);

    expect(scheduleErrorQueues).toHaveBeenCalledWith(boss);
    expect(syncErrorGroups).toHaveBeenCalledWith({ connection: clickhouse, database });
  });
});
