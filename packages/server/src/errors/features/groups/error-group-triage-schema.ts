import { errorGroupStatusSchema } from "@openperf/shared";
import { z } from "zod";

import { errorLevelSchema, platformSchema } from "../../../otlp";

export const errorGroupTriageSchema = z
  .object({
    id: z.string(),
    projectId: z.string(),
    fingerprint: z.string(),
    type: z.string(),
    message: z.string(),
    culprit: z.string().nullable(),
    level: errorLevelSchema,
    platform: platformSchema,
    status: errorGroupStatusSchema,
    statusChangedAt: z.iso.datetime(),
    firstSeenAt: z.iso.datetime(),
    handled: z.boolean().nullable(),
  })
  .meta({ id: "ErrorGroupTriage" });

export type ErrorGroupTriage = z.infer<typeof errorGroupTriageSchema>;
