import { pick } from "radashi";

import type { PerformanceTransactionData } from "@/libs/api";

export const toTransactionQuery = (
  query: PerformanceTransactionData["query"],
): PerformanceTransactionData["query"] =>
  pick(query, ["from", "to", "name", "platform", "op", "projectIds", "environment"]);
