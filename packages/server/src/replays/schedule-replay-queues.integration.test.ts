import { afterAll, describe, expect, it } from "bun:test";

import { createIsolatedBoss } from "../testing";
import { replayQueueOptions, replayQueues } from "./constants";
import { scheduleReplayQueues } from "./schedule-replay-queues";

const { boss, close } = await createIsolatedBoss();

afterAll(() => close());

describe("scheduleReplayQueues", () => {
  it("should create the replay queues and schedule the cleanup", async () => {
    await scheduleReplayQueues(boss);

    expect((await boss.getQueues()).map((queue) => queue.name).toSorted()).toEqual(
      Object.keys(replayQueueOptions).toSorted(),
    );
    expect((await boss.getSchedules()).map((schedule) => schedule.name).toSorted()).toEqual([
      replayQueues.cleanup,
    ]);
  });
});
