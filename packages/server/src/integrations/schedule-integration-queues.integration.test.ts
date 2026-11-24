import { afterAll, describe, expect, it } from "bun:test";

import { createIsolatedBoss } from "../testing";
import { integrationQueueOptions, integrationQueues } from "./constants";
import { scheduleIntegrationQueues } from "./schedule-integration-queues";

const { boss, close } = await createIsolatedBoss();

afterAll(() => close());

describe("scheduleIntegrationQueues", () => {
  it("should create the integration queues and schedule the maintenance", async () => {
    await scheduleIntegrationQueues(boss);

    expect((await boss.getQueues()).map((queue) => queue.name).toSorted()).toEqual(
      Object.keys(integrationQueueOptions).toSorted(),
    );
    expect((await boss.getSchedules()).map((schedule) => schedule.name).toSorted()).toEqual([
      integrationQueues.maintenance,
    ]);
  });
});
