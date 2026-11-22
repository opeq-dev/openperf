import { z } from "zod";

export const alertSubscriptionResponse = z
  .object({ subscribed: z.boolean() })
  .meta({ id: "AlertSubscription" });
