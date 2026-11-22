import { z } from "zod";

import { performanceHealthSchema, performanceUnitSchema } from "../../libs/metric";
import { domainGroupSchema, queryGroupSchema } from "../dependency";
import { transactionListItemSchema } from "../transaction";
import { backendSummarySchema } from "./backend-summary-schema";

const changedTransactionSchema = transactionListItemSchema
  .extend({
    change: z
      .object({
        kind: z.enum(["slower", "failing", "faster"]),
        unit: performanceUnitSchema,
        before: z.number(),
        after: z.number(),
      })
      .meta({ id: "TransactionChange" }),
  })
  .meta({ id: "ChangedTransaction" });

export const backendOverviewSchema = backendSummarySchema
  .extend({
    changes: z.array(changedTransactionSchema),
    breakdown: z.array(
      z
        .object({
          op: z.string().nullable(),
          timeSpent: z.number(),
          share: z.number(),
          previousShare: z.number().nullable(),
        })
        .meta({ id: "OpTimeShare" }),
    ),
    timeShare: z.array(
      transactionListItemSchema
        .extend({ timeShare: z.number() })
        .meta({ id: "TransactionTimeShare" }),
    ),
    queries: z.array(
      queryGroupSchema
        .extend({
          previousAvg: z.number().nullable(),
          health: performanceHealthSchema,
        })
        .meta({ id: "ComparedQueryGroup" }),
    ),
    domains: z.array(domainGroupSchema),
  })
  .meta({ id: "BackendOverview" });

export type BackendOverview = z.infer<typeof backendOverviewSchema>;

export type ChangedTransaction = z.infer<typeof changedTransactionSchema>;
