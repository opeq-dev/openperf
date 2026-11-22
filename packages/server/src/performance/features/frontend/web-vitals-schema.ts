import type { WebVitalName } from "@openperf/shared";
import { z } from "zod";

const webVitalMetricSchema = z
  .object({
    p75: z.number(),
    count: z.number().int(),
    good: z.number(),
    needsImprovement: z.number(),
    poor: z.number(),
  })
  .meta({ id: "WebVitalMetric" });

export const webVitalsSchema = z
  .object({
    lcp: webVitalMetricSchema.optional(),
    fcp: webVitalMetricSchema.optional(),
    cls: webVitalMetricSchema.optional(),
    inp: webVitalMetricSchema.optional(),
    ttfb: webVitalMetricSchema.optional(),
  })
  .meta({ id: "WebVitals" });

export type WebVitalMetric = z.infer<typeof webVitalMetricSchema>;
export type WebVitals = Partial<Record<WebVitalName, WebVitalMetric>>;
