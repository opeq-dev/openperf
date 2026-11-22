import { errorLevels, platforms } from "@openperf/shared";
import { z } from "zod";

import { breadcrumb } from "./breadcrumb";

export const errorEvent = z.object({
  id: z.string(),
  projectId: z.string(),
  fingerprint: z.string(),
  timestamp: z.iso.datetime(),
  environment: z.string(),
  serviceName: z.string(),
  platform: z.enum(platforms),
  level: z.enum(errorLevels),
  handled: z.boolean().nullable(),
  type: z.string(),
  message: z.string(),
  culprit: z.string().nullable(),
  stack: z.string().nullable(),
  rawStack: z.string().nullable(),
  transaction: z.string().nullable(),
  traceId: z.string().nullable(),
  spanId: z.string().nullable(),
  userId: z.string().nullable(),
  attributes: z.record(z.string(), z.string()),
  resourceAttributes: z.record(z.string(), z.string()),
  breadcrumbs: z.array(breadcrumb).default([]),
});

export type ErrorEvent = z.infer<typeof errorEvent>;
