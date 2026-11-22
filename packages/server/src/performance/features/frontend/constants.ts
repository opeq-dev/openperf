import type { WebVitalName } from "@openperf/shared";

import { NS_PER_MS } from "../../../platform/clickhouse";

export const PAGE_VITALS = ["lcp", "inp", "cls"] as const satisfies readonly WebVitalName[];

export const PAGES_SOURCE_LIMIT = 50;

export const PAGES_TO_FIX_LIMIT = 5;

export const PAGES_LIMIT = 10;

export const pageLoadPercentile = `quantileTDigestMerge(0.75)(page_load_state) / ${NS_PER_MS} AS page_load_p75`;
