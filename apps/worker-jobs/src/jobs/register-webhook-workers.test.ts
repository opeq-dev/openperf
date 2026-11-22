import { webhookQueues } from "@openperf/server/webhooks";
import { describe, expect, it } from "vite-plus/test";

import { createFakeBoss } from "../testing";
import { registerWebhookWorkers } from "./register-webhook-workers";

describe("registerWebhookWorkers", () => {
  it.each([
    {
      when: "an encryption key is set",
      encryptionKey: "key",
      queues: [webhookQueues.deliver, webhookQueues.cleanup],
    },
    { when: "no encryption key is set", encryptionKey: undefined, queues: [webhookQueues.cleanup] },
  ])("should register $queues when $when", async ({ encryptionKey, queues }) => {
    const { boss, database, getQueues } = createFakeBoss();

    await registerWebhookWorkers({ boss, database, deliveryConcurrency: 1, encryptionKey });

    expect(getQueues()).toEqual(queues);
  });
});
