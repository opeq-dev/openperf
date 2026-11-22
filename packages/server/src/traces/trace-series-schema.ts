import { z } from "zod";

export const traceSeriesSchema = z
  .object({
    bucketSeconds: z.number().int(),
    buckets: z.array(
      z.object({
        timestamp: z.iso.datetime(),
        ok: z.number().int(),
        failed: z.number().int(),
      }),
    ),
    lastBucketPartial: z.boolean(),
  })
  .meta({ id: "TraceSeries" });

export type TraceSeries = z.infer<typeof traceSeriesSchema>;
