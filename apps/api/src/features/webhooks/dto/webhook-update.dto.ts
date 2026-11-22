import { z } from "zod";

import { webhookCreateDto } from "./webhook-create.dto";

export const webhookUpdateDto = webhookCreateDto
  .partial()
  .extend({ enabled: z.boolean().optional() })
  .meta({ id: "WebhookUpdate" });

export type WebhookUpdate = z.infer<typeof webhookUpdateDto>;
