import { z } from "zod";

export const logSeriesSchema = z
  .object({
    bucketSeconds: z.number().int(),
    buckets: z.array(
      z.object({
        timestamp: z.iso.datetime(),
        trace: z.number().int(),
        debug: z.number().int(),
        info: z.number().int(),
        warn: z.number().int(),
        error: z.number().int(),
        fatal: z.number().int(),
      }),
    ),
    lastBucketPartial: z.boolean(),
  })
  .meta({ id: "LogSeries" });

export type LogSeries = z.infer<typeof logSeriesSchema>;
