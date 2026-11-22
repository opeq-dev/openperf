import { z } from "zod";

import { platformSchema } from "../../../otlp";
import { traceSummarySchema } from "../../../traces";
import { performanceMetricSchema } from "../../libs/metric";
import { webVitalsSchema } from "../frontend";
import { spanOpBreakdownSchema } from "./span-op-breakdown-schema";
import { transactionSummarySchema } from "./transaction-summary-schema";
import { vitalSeriesSchema } from "./vital-series-schema";

export const transactionDetailSchema = z
  .object({
    transaction: z.string(),
    op: z.string(),
    platform: platformSchema,
    summary: transactionSummarySchema,
    metrics: z.object({
      throughput: performanceMetricSchema,
      latency: performanceMetricSchema,
      failures: performanceMetricSchema,
    }),
    breakdown: z.array(spanOpBreakdownSchema),
    slowest: z.array(traceSummarySchema),
    vitals: webVitalsSchema.nullable(),
    vitalSeries: vitalSeriesSchema.nullable(),
    pageMetrics: z
      .object({ score: performanceMetricSchema, users: performanceMetricSchema })
      .nullable(),
  })
  .meta({ id: "TransactionDetail" });

export type TransactionDetail = z.infer<typeof transactionDetailSchema>;
