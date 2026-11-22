import { pick } from "radashi";

import type { PerformanceQueryData } from "@/libs/api";

export const toQueryDetailQuery = (
  query: PerformanceQueryData["query"],
): PerformanceQueryData["query"] =>
  pick(query, ["from", "to", "description", "dbSystem", "projectIds", "environment"]);
