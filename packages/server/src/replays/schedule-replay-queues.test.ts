import { describe, expect, it } from "bun:test";

import { createFakeBoss } from "../testing";
import { replayQueueOptions, replayQueues } from "./constants";
import { scheduleReplayQueues } from "./schedule-replay-queues";

describe("scheduleReplayQueues", () => {
  it("should create the replay queues and schedule the cleanup", async () => {
    const { boss, createQueue, schedule } = createFakeBoss();

    await scheduleReplayQueues(boss);

    expect(createQueue.mock.calls.toSorted(([a], [b]) => a.localeCompare(b))).toEqual(
      Object.entries(replayQueueOptions).toSorted(([a], [b]) => a.localeCompare(b)),
    );
    expect(schedule.mock.calls).toEqual([[replayQueues.cleanup, "45 3 * * *"]]);
  });
});
