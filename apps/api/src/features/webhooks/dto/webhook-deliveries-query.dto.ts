import { z } from "zod";

export const webhookDeliveriesQueryDto = z.object({
  cursor: z.string().max(64).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type WebhookDeliveriesQuery = z.infer<typeof webhookDeliveriesQueryDto>;
