import { z } from "zod";

import { logEventSchema } from "../logs";
import { replayErrorSchema } from "./replay-error-schema";
import { replaySummarySchema } from "./replay-summary-schema";

export const replayDetailSchema = replaySummarySchema
  .extend({
    errors: z.array(replayErrorSchema),
    logs: z.array(logEventSchema),
    segments: z.array(
      z.object({
        segment: z.number().int(),
        startedAt: z.iso.datetime(),
        endedAt: z.iso.datetime(),
        sizeBytes: z.number().int(),
      }),
    ),
  })
  .meta({ id: "ReplayDetail" });

export type ReplayDetail = z.infer<typeof replayDetailSchema>;
