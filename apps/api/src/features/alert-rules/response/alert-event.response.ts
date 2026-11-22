import { alertEventTypes } from "@openperf/server/postgres";
import { z } from "zod";

import { dateTimeSchema } from "../../../common/schema";
import { alertDeliveryResponse } from "./alert-delivery.response";

export const alertEventResponse = z
  .object({
    id: z.string(),
    type: z.enum(alertEventTypes),
    value: z.number().nullable(),
    environments: z.array(z.string()),
    group: z.object({ id: z.string(), type: z.string(), message: z.string() }).nullable(),
    deliveries: z.array(alertDeliveryResponse),
    createdAt: dateTimeSchema,
  })
  .meta({ id: "AlertEvent" });

export type AlertEvent = z.input<typeof alertEventResponse>;
