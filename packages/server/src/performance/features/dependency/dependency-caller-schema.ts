import { z } from "zod";

import { platformSchema } from "../../../otlp";

export const dependencyCallerSchema = z
  .object({
    transaction: z.string(),
    op: z.string(),
    platform: platformSchema,
    traces: z.number().int(),
    calls: z.number().int(),
    perTransaction: z.number(),
    timeSpent: z.number(),
  })
  .meta({ id: "DependencyCaller" });

export type DependencyCaller = z.infer<typeof dependencyCallerSchema>;
