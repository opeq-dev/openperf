import { z } from "zod";

import { dependencyCallerSchema } from "./dependency-caller-schema";
import { dependencyMetricsSchema } from "./dependency-metrics-schema";
import { dependencySampleSchema } from "./dependency-sample-schema";
import { dependencySeriesSchema } from "./dependency-series-schema";
import { dependencyStatsSchema } from "./dependency-stats-schema";

export const queryDetailSchema = z
  .object({
    description: z.string(),
    dbSystem: z.string(),
    exampleText: z.string(),
    serverAddress: z.string(),
    summary: dependencyStatsSchema,
    series: dependencySeriesSchema,
    metrics: dependencyMetricsSchema,
    callers: z.array(dependencyCallerSchema),
    samples: z.array(dependencySampleSchema),
  })
  .meta({ id: "QueryDetail" });

export type QueryDetail = z.infer<typeof queryDetailSchema>;
