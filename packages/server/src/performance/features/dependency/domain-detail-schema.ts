import { z } from "zod";

import { dependencyCallerSchema } from "./dependency-caller-schema";
import { dependencyMetricsSchema } from "./dependency-metrics-schema";
import { dependencySampleSchema } from "./dependency-sample-schema";
import { dependencySeriesSchema } from "./dependency-series-schema";
import { dependencyStatsSchema } from "./dependency-stats-schema";
import { domainGroupSchema } from "./domain-group-schema";

const domainEndpointSchema = dependencyStatsSchema
  .extend({ description: z.string() })
  .meta({ id: "DomainEndpoint" });

export const domainDetailSchema = z
  .object({
    summary: domainGroupSchema,
    series: dependencySeriesSchema,
    metrics: dependencyMetricsSchema,
    endpoints: z.array(domainEndpointSchema),
    callers: z.array(dependencyCallerSchema),
    samples: z.array(dependencySampleSchema),
  })
  .meta({ id: "DomainDetail" });

export type DomainDetail = z.infer<typeof domainDetailSchema>;
export type DomainEndpoint = z.infer<typeof domainEndpointSchema>;
