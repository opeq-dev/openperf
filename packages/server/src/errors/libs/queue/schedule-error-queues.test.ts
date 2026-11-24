import { describe, expect, it } from "bun:test";

import { createFakeBoss } from "../../../testing";
import { errorQueueOptions, errorQueues } from "./constants";
import { scheduleErrorQueues } from "./schedule-error-queues";

describe("scheduleErrorQueues", () => {
  it("should create the error queues and schedule the group sync", async () => {
    const { boss, createQueue, schedule } = createFakeBoss();

    await scheduleErrorQueues(boss);

    expect(createQueue.mock.calls.toSorted(([a], [b]) => a.localeCompare(b))).toEqual(
      Object.entries(errorQueueOptions).toSorted(([a], [b]) => a.localeCompare(b)),
    );
    expect(schedule.mock.calls).toEqual([[errorQueues.syncGroups, "* * * * *"]]);
  });
});
