import { inboundFilters } from "@openperf/shared";
import { monotonicFactory } from "ulid";

import { getNowNanos } from "./get-now-nanos";
import type { NormalizeOptions } from "./types";

const createUlid = monotonicFactory();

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
