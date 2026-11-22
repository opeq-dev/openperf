import { z } from "zod";

const vitalValue = z.number().nullable();

export const vitalSeriesSchema = z
  .object({
    bucketSeconds: z.number().int(),
    buckets: z.array(
      z.object({
        timestamp: z.iso.datetime(),
        lcp: vitalValue,
        fcp: vitalValue,
        cls: vitalValue,
        inp: vitalValue,
        ttfb: vitalValue,
      }),
    ),
  })
  .meta({ id: "VitalSeries" });
