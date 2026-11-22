import { z } from "zod";

export const dependencySampleSchema = z
  .object({
    projectId: z.string(),
    traceId: z.string(),
    spanId: z.string(),
    transaction: z.string(),
    transactionOp: z.string(),
    startTime: z.iso.datetime(),
    durationMs: z.number(),
    failed: z.boolean(),
  })
  .meta({ id: "DependencySample" });

export type DependencySample = z.infer<typeof dependencySampleSchema>;
