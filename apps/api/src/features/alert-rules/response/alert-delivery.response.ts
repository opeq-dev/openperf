import { notificationDeliveryStatuses } from "@openperf/server/postgres";
import { z } from "zod";

import { dateTimeSchema } from "../../../common/schema";
import { alertChannelSchema } from "../dto";

export const alertDeliveryResponse = z
  .object({
    id: z.string(),
    channel: alertChannelSchema,
    recipient: z.string(),
    status: z.enum(notificationDeliveryStatuses),
    error: z.string().nullable(),
    sentAt: dateTimeSchema.nullable(),
  })
  .meta({ id: "AlertDelivery" });
