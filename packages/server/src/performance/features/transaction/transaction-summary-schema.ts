import { z } from "zod";

import { platformSchema } from "../../../otlp";

export const transactionSummarySchema = z
  .object({
    transaction: z.string(),
    op: z.string(),
    platform: platformSchema,
    serviceName: z.string(),
    count: z.number().int(),
    perMinute: z.number(),
    failureRate: z.number(),
    users: z.number().int(),
    lastSeenAt: z.iso.datetime(),
    p50: z.number(),
    p75: z.number(),
    p95: z.number(),
    p99: z.number(),
  })
  .meta({ id: "TransactionSummary" });

export type TransactionSummary = z.infer<typeof transactionSummarySchema>;
