import type { InboundFilter } from "@openperf/shared";

export interface NormalizeOptions {
  createId?: (timestamp: string) => string;
  filteredQueryParams?: null | readonly string[];
  inboundFilters?: readonly InboundFilter[];
  now?: bigint;
}
