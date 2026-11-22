import { z } from "zod";

import { performanceMetricSchema } from "../../libs/metric";

export const dependencyMetricsSchema = z
  .object({
    throughput: performanceMetricSchema,
    duration: performanceMetricSchema,
    failures: performanceMetricSchema,
  })
  .meta({ id: "DependencyMetrics" });

export type DependencyMetrics = z.infer<typeof dependencyMetricsSchema>;
