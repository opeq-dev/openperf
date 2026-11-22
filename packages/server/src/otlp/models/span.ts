import { platforms, spanStatuses } from "@openperf/shared";
import { z } from "zod";

import { spanEvent } from "./span-event";

const spanKinds = ["internal", "server", "client", "producer", "consumer"] as const;

export type SpanKind = (typeof spanKinds)[number];

export const span = z.object({
  projectId: z.string(),
  traceId: z.string(),
  spanId: z.string(),
  parentSpanId: z.string().nullable(),
  segmentId: z.string(),
  segmentTransaction: z.string(),
  segmentOp: z.string(),
  isRoot: z.boolean(),
  isTransaction: z.boolean(),
  transaction: z.string(),
  name: z.string(),
  op: z.string(),
  category: z.string(),
  description: z.string(),
  serverAddress: z.string(),
  kind: z.enum(spanKinds),
  status: z.enum(spanStatuses),
  statusMessage: z.string().nullable(),
  startTime: z.iso.datetime(),
  endTime: z.iso.datetime(),
  durationNs: z.number(),
  environment: z.string(),
  serviceName: z.string(),
  platform: z.enum(platforms),
  httpMethod: z.string().nullable(),
  httpRoute: z.string().nullable(),
  httpStatusCode: z.number().int().nullable(),
  dbSystem: z.string().nullable(),
  urlPath: z.string().nullable(),
  userId: z.string().nullable(),
  measurements: z.record(z.string(), z.number()),
  attributes: z.record(z.string(), z.string()),
  resourceAttributes: z.record(z.string(), z.string()),
  events: z.array(spanEvent),
});

export type Span = z.infer<typeof span>;
