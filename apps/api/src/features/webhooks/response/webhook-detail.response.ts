import { z } from "zod";

import { webhookResponse } from "./webhook.response";

export const webhookDetailResponse = webhookResponse
  .extend({ secret: z.string() })
  .meta({ id: "WebhookDetail" });
