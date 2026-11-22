import { z } from "zod";

export const releaseSeriesSchema = z
  .object({
    bucketSeconds: z.number().int(),
    buckets: z.array(
      z.object({
        timestamp: z.iso.datetime(),
        errors: z.number().int(),
        transactions: z.number().int(),
        failed: z.number().int(),
      }),
    ),
    lastBucketPartial: z.boolean(),
  })
  .meta({ id: "ReleaseSeries" });

export type ReleaseSeries = z.infer<typeof releaseSeriesSchema>;
