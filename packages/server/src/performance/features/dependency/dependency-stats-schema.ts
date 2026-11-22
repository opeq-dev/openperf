import { z } from "zod";

export const dependencyStatsSchema = z
  .object({
    count: z.number().int(),
    perMinute: z.number(),
    avg: z.number(),
    p95: z.number(),
    failureRate: z.number(),
    timeSpent: z.number(),
    timeSpentShare: z.number(),
    perTransaction: z.number(),
  })
  .meta({ id: "DependencyStats" });

export type DependencyStats = z.infer<typeof dependencyStatsSchema>;
