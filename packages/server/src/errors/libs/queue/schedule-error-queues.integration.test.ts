import { afterAll, describe, expect, it } from "bun:test";

import { createIsolatedBoss } from "../../../testing";
import { errorQueueOptions, errorQueues } from "./constants";
import { scheduleErrorQueues } from "./schedule-error-queues";

const { boss, close } = await createIsolatedBoss();

afterAll(() => close());

describe("scheduleErrorQueues", () => {
  it("should create the error queues and schedule the group sync", async () => {
    await scheduleErrorQueues(boss);

    expect((await boss.getQueues()).map((queue) => queue.name).toSorted()).toEqual(
      Object.keys(errorQueueOptions).toSorted(),
    );
    expect((await boss.getSchedules()).map((schedule) => schedule.name).toSorted()).toEqual([
      errorQueues.syncGroups,
    ]);
  });
});
