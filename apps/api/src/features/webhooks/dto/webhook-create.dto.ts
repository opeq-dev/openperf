import { webhookEventTypes } from "@openperf/shared";
import { z } from "zod";

export const webhookCreateDto = z
  .object({
    url: z.url({ protocol: /^https$/u }).max(2048),
    events: z.array(z.enum(webhookEventTypes)).min(1),
  })
  .meta({ id: "WebhookCreate" });

export type WebhookCreate = z.infer<typeof webhookCreateDto>;
