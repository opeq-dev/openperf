import { z } from "zod";

export const webhookTestQueuedResponse = z
  .object({ queued: z.boolean() })
  .meta({ id: "WebhookTestQueued" });
