import { inboundFilters } from "@openperf/shared";

import { createUlid } from "../../../platform/id";
import { getNowNanos } from "./get-now-nanos";
import type { NormalizeOptions } from "./types";

export const resolveNormalizeOptions = ({
  now = getNowNanos(),
  createId = () => createUlid(),
  filteredQueryParams = null,
  inboundFilters: enabledFilters = inboundFilters,
}: NormalizeOptions = {}) => ({
  now,
  createId,
  filteredQueryParams,
  inboundFilters: enabledFilters,
});
