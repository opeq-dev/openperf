import { webhookDeliveryEventTypes, webhookDeliveryStatuses } from "@openperf/server/postgres";
import { z } from "zod";

import { dateTimeSchema } from "../../../common/schema";

export const webhookDeliveryResponse = z
  .object({
    id: z.string(),
    eventId: z.string(),
    eventType: z.enum(webhookDeliveryEventTypes),
    status: z.enum(webhookDeliveryStatuses),
    attempts: z.number().int(),
    responseStatus: z.number().int().nullable(),
    responseBody: z.string().nullable(),
    durationMs: z.number().int().nullable(),
    error: z.string().nullable(),
    payload: z.record(z.string(), z.unknown()),
    createdAt: dateTimeSchema,
    sentAt: dateTimeSchema.nullable(),
  })
  .meta({ id: "WebhookDelivery" });
