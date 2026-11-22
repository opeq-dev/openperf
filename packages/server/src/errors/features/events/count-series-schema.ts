import { z } from "zod";

export const countSeriesSchema = z
  .object({
    bucketSeconds: z.number().int(),
    buckets: z.array(z.object({ timestamp: z.iso.datetime(), count: z.number().int() })),
    lastBucketPartial: z.boolean(),
  })
  .meta({ id: "Series" });

export type CountSeries = z.infer<typeof countSeriesSchema>;
