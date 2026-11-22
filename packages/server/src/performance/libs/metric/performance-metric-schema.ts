import { z } from "zod";

export const performanceHealthSchema = z
  .enum(["normal", "improved", "degraded", "critical"])
  .meta({ id: "PerformanceHealth" });

export const performanceUnitSchema = z
  .enum(["count", "duration", "percent", "rate", "apdex", "score"])
  .meta({ id: "PerformanceUnit" });

export const performanceMetricSchema = z
  .object({
    unit: performanceUnitSchema,
    value: z.number().nullable(),
    previous: z.number().nullable(),
    health: performanceHealthSchema.nullable(),
    buckets: z.array(
      z
        .object({
          timestamp: z.iso.datetime(),
          value: z.number().nullable(),
          previous: z.number().nullable(),
          health: performanceHealthSchema.nullable(),
        })
        .meta({ id: "PerformanceMetricBucket" }),
    ),
  })
  .meta({ id: "PerformanceMetric" });

export type PerformanceHealth = z.infer<typeof performanceHealthSchema>;
export type PerformanceMetric = z.infer<typeof performanceMetricSchema>;
export type PerformanceUnit = z.infer<typeof performanceUnitSchema>;
