import { z } from "zod";

export const dependencySeriesSchema = z
  .object({
    bucketSeconds: z.number().int(),
    buckets: z.array(
      z.object({
        timestamp: z.iso.datetime(),
        count: z.number().int(),
        avg: z.number().nullable(),
        p95: z.number().nullable(),
        failed: z.number().int(),
        status2xx: z.number().int(),
        status3xx: z.number().int(),
        status4xx: z.number().int(),
        status5xx: z.number().int(),
      }),
    ),
  })
  .meta({ id: "DependencySeries" });

export type DependencySeries = z.infer<typeof dependencySeriesSchema>;
