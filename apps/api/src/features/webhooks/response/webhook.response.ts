import { webhookEventTypes } from "@openperf/shared";
import { z } from "zod";

import { dateTimeSchema } from "../../../common/schema";

export const webhookResponse = z
  .object({
    id: z.string(),
    url: z.string(),
    events: z.array(z.enum(webhookEventTypes)),
    enabled: z.boolean(),
    consecutiveFailures: z.number().int(),
    lastError: z.string().nullable(),
    lastDeliveredAt: dateTimeSchema.nullable(),
    createdAt: dateTimeSchema,
  })
  .meta({ id: "Webhook" });
