import type { WebVitalName } from "@openperf/shared";

export const PAGE_VITALS = ["lcp", "inp", "cls"] as const satisfies readonly WebVitalName[];
