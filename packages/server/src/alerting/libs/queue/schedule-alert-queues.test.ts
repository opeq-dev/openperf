import { describe, expect, it } from "bun:test";

import { createFakeBoss } from "../../../testing";
import { alertQueueOptions, alertQueues } from "./constants";
import { scheduleAlertQueues } from "./schedule-alert-queues";

describe("scheduleAlertQueues", () => {
  it("should create the alert queues and schedule the evaluation tick and the cleanup", async () => {
    const { boss, createQueue, schedule } = createFakeBoss();

    await scheduleAlertQueues(boss);

    expect(createQueue.mock.calls.toSorted(([a], [b]) => a.localeCompare(b))).toEqual(
      Object.entries(alertQueueOptions).toSorted(([a], [b]) => a.localeCompare(b)),
    );
    expect(schedule.mock.calls).toEqual([
      [alertQueues.evaluateTick, "* * * * *"],
      [alertQueues.cleanup, "0 3 * * *"],
    ]);
  });
});
