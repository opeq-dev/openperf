import { describe, expect, it } from "bun:test";

import { createFakeBoss } from "../../../testing";
import { webhookQueueOptions, webhookQueues } from "./constants";
import { scheduleWebhookQueues } from "./schedule-webhook-queues";

describe("scheduleWebhookQueues", () => {
  it("should create the webhook queues and schedule the cleanup", async () => {
    const { boss, createQueue, schedule } = createFakeBoss();

    await scheduleWebhookQueues(boss);

    expect(createQueue.mock.calls.toSorted(([a], [b]) => a.localeCompare(b))).toEqual(
      Object.entries(webhookQueueOptions).toSorted(([a], [b]) => a.localeCompare(b)),
    );
    expect(schedule.mock.calls).toEqual([[webhookQueues.cleanup, "30 3 * * *"]]);
  });
});
