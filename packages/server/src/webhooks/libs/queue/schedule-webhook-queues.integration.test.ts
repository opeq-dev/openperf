import { afterAll, describe, expect, it } from "bun:test";

import { createIsolatedBoss } from "../../../testing";
import { webhookQueueOptions, webhookQueues } from "./constants";
import { scheduleWebhookQueues } from "./schedule-webhook-queues";

const { boss, close } = await createIsolatedBoss();

afterAll(() => close());

describe("scheduleWebhookQueues", () => {
  it("should create the webhook queues and schedule the cleanup", async () => {
    await scheduleWebhookQueues(boss);

    expect((await boss.getQueues()).map((queue) => queue.name).toSorted()).toEqual(
      Object.keys(webhookQueueOptions).toSorted(),
    );
    expect((await boss.getSchedules()).map((schedule) => schedule.name).toSorted()).toEqual([
      webhookQueues.cleanup,
    ]);
  });
});
