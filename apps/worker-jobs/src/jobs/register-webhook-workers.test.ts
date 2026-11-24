import { beforeEach, describe, expect, it, mock } from "bun:test";

import { createFakeBoss } from "@openperf/server/testing";
import * as webhooks from "@openperf/server/webhooks";
import { webhookQueues } from "@openperf/server/webhooks";

const cleanWebhookDeliveries = mock<typeof webhooks.cleanWebhookDeliveries>();
const deliverWebhook = mock<typeof webhooks.deliverWebhook>();

await mock.module("@openperf/server/webhooks", () => ({
  ...webhooks,
  cleanWebhookDeliveries,
  deliverWebhook,
}));

const { registerWebhookWorkers } = await import("./register-webhook-workers");

describe("registerWebhookWorkers", () => {
  beforeEach(() => {
    cleanWebhookDeliveries.mockReset();
    deliverWebhook.mockReset();
  });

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

    expect(getQueues()).toEqual([...queues]);
  });

  it("should deliver the webhook with the encryption key when a delivery job runs", async () => {
    const { boss, database, runJob } = createFakeBoss();
    await registerWebhookWorkers({ boss, database, deliveryConcurrency: 1, encryptionKey: "key" });

    await runJob(webhookQueues.deliver, { deliveryId: "delivery-1" });

    expect(deliverWebhook).toHaveBeenCalledWith({
      database,
      deliveryId: "delivery-1",
      encryptionKey: "key",
    });
  });

  it("should clean webhook deliveries when a cleanup job runs", async () => {
    const { boss, database, runJob } = createFakeBoss();
    await registerWebhookWorkers({ boss, database, deliveryConcurrency: 1, encryptionKey: "key" });

    await runJob(webhookQueues.cleanup);

    expect(cleanWebhookDeliveries).toHaveBeenCalledWith({ database });
  });
});
