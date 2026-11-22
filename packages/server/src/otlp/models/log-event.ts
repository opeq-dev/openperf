import { platforms, severities } from "@openperf/shared";
import { z } from "zod";

export const logEvent = z.object({
  id: z.string(),
  projectId: z.string(),
  timestamp: z.iso.datetime(),
  observedAt: z.iso.datetime(),
  severity: z.enum(severities),
  severityNumber: z.number().int(),
  body: z.string(),
  environment: z.string(),
  serviceName: z.string(),
  platform: z.enum(platforms),
  traceId: z.string().nullable(),
  spanId: z.string().nullable(),
  scopeName: z.string().nullable(),
  attributes: z.record(z.string(), z.string()),
  resourceAttributes: z.record(z.string(), z.string()),
});

export type LogEvent = z.infer<typeof logEvent>;
