import { z } from "zod";

import { transactionSummarySchema } from "./transaction-summary-schema";

export const transactionListItemSchema = transactionSummarySchema
  .extend({ projectId: z.string() })
  .meta({ id: "TransactionListItem" });

export type TransactionListItem = z.infer<typeof transactionListItemSchema>;
