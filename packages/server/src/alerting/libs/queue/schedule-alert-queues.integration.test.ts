import { afterAll, describe, expect, it } from "bun:test";

import { createIsolatedBoss } from "../../../testing";
import { alertQueueOptions, alertQueues } from "./constants";
import { scheduleAlertQueues } from "./schedule-alert-queues";

const { boss, close } = await createIsolatedBoss();

afterAll(() => close());

describe("scheduleAlertQueues", () => {
  it("should create the alert queues and schedule the evaluation tick and the cleanup", async () => {
    await scheduleAlertQueues(boss);

    expect((await boss.getQueues()).map((queue) => queue.name).toSorted()).toEqual(
      Object.keys(alertQueueOptions).toSorted(),
    );
    expect((await boss.getSchedules()).map((schedule) => schedule.name).toSorted()).toEqual(
      [alertQueues.evaluateTick, alertQueues.cleanup].toSorted(),
    );
  });
});
