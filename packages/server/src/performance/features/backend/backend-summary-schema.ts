import { z } from "zod";

import { performanceMetricSchema } from "../../libs/metric";

export const backendSummarySchema = z
  .object({
    latency: performanceMetricSchema,
    failures: performanceMetricSchema,
    apdex: performanceMetricSchema,
    throughput: performanceMetricSchema,
  })
  .meta({ id: "BackendSummary" });

export type BackendSummary = z.infer<typeof backendSummarySchema>;
