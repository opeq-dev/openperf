import { describe, expect, it } from "bun:test";

import { createFakeBoss } from "../testing";
import { integrationQueueOptions, integrationQueues } from "./constants";
import { scheduleIntegrationQueues } from "./schedule-integration-queues";

describe("scheduleIntegrationQueues", () => {
  it("should create the integration queues and schedule the maintenance", async () => {
    const { boss, createQueue, schedule } = createFakeBoss();

    await scheduleIntegrationQueues(boss);

    expect(createQueue.mock.calls.toSorted(([a], [b]) => a.localeCompare(b))).toEqual(
      Object.entries(integrationQueueOptions).toSorted(([a], [b]) => a.localeCompare(b)),
    );
    expect(schedule.mock.calls).toEqual([[integrationQueues.maintenance, "15 3 * * *"]]);
  });
});
