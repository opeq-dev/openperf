import { z } from "zod";

import { logEventSchema } from "../logs";
import { spanSchema } from "./span-schema";
import { traceErrorSchema } from "./trace-error-schema";

export const traceDetailSchema = z
  .object({
    traceId: z.string(),
    startTime: z.iso.datetime(),
    endTime: z.iso.datetime(),
    durationMs: z.number(),
    spanCount: z.number().int(),
    errorCount: z.number().int(),
    spans: z.array(spanSchema),
    logs: z.array(logEventSchema),
    logCount: z.number().int(),
    logProjectIds: z.array(z.string()),
    errors: z.array(traceErrorSchema),
  })
  .meta({ id: "TraceDetail" });

export type TraceDetail = z.infer<typeof traceDetailSchema>;
