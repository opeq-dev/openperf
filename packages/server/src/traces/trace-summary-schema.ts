import { spanStatuses } from "@openperf/shared";
import { z } from "zod";

import { platformSchema } from "../otlp";

export const traceSummarySchema = z
  .object({
    projectId: z.string(),
    traceId: z.string(),
    transaction: z.string(),
    rootName: z.string(),
    rootOp: z.string(),
    rootService: z.string(),
    environment: z.string(),
    platform: platformSchema,
    startTime: z.iso.datetime(),
    durationMs: z.number(),
    status: z.enum(spanStatuses),
    spanCount: z.number().int(),
    errorCount: z.number().int(),
    services: z.array(z.string()),
  })
  .meta({ id: "TraceSummary" });

export type TraceSummary = z.infer<typeof traceSummarySchema>;
