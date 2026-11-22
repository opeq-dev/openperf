import { z } from "zod";

export const errorEventSeriesSchema = z
  .object({
    bucketSeconds: z.number().int(),
    buckets: z.array(
      z.object({
        timestamp: z.iso.datetime(),
        count: z.number().int(),
        regressed: z.number().int(),
        unhandled: z.number().int(),
      }),
    ),
    lastBucketPartial: z.boolean(),
    total: z.number().int(),
  })
  .meta({ id: "ErrorEventSeries" });

export type ErrorEventSeries = z.infer<typeof errorEventSeriesSchema>;
