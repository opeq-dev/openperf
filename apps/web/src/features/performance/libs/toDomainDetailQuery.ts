import { pick } from "radashi";

import type { PerformanceDomainData } from "@/libs/api";

export const toDomainDetailQuery = (
  query: PerformanceDomainData["query"],
): PerformanceDomainData["query"] =>
  pick(query, ["from", "to", "address", "projectIds", "environment"]);
