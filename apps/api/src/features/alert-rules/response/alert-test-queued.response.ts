import { z } from "zod";

export const alertTestQueuedResponse = z
  .object({ queued: z.boolean() })
  .meta({ id: "AlertRuleTestQueued" });
