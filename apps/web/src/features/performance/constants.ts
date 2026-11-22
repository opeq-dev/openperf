import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { chartSwatchClassNames } from "@openperf/deft";
import type { VitalBand, WebVitalName } from "@openperf/shared";

import type { PerformanceHealth, TransactionChange } from "@/libs/api";

export const performanceSections = {
  backend: {
    title: msg`Backend`,
    to: "/$organizationSlug/performance/backend",
    projectTypes: ["bun", "node"],
    lists: {
      transactions: {
        to: "/$organizationSlug/performance/backend/transactions",
        detail: "/$organizationSlug/performance/backend/transaction",
        label: msg`Transactions`,
      },
      queries: {
        to: "/$organizationSlug/performance/backend/queries",
        detail: "/$organizationSlug/performance/backend/query",
        label: msg`Queries`,
      },
      outbound: {
        to: "/$organizationSlug/performance/backend/outbound",
        detail: "/$organizationSlug/performance/backend/domain",
        label: msg`Outbound`,
      },
    },
  },
  frontend: {
    title: msg`Frontend`,
    to: "/$organizationSlug/performance/frontend",
    projectTypes: ["js"],
    lists: {
      pageloads: {
        to: "/$organizationSlug/performance/frontend/pageloads",
        detail: "/$organizationSlug/performance/frontend/transaction",
        label: msg`Page loads`,
      },
    },
  },
} as const;

export type PerformanceList =
  | BackendLists[keyof BackendLists]
  | typeof performanceSections.frontend.lists.pageloads;

export type PerformanceSectionId = keyof typeof performanceSections;

type BackendLists = typeof performanceSections.backend.lists;

export const transactionLists = {
  server: performanceSections.backend.lists.transactions,
  browser: performanceSections.frontend.lists.pageloads,
} as const;

export type TransactionPlatform = keyof typeof transactionLists;

export const SCORE_TICKS = [0, 20, 40, 60, 80, 100];

export const vitalChartTones = {
  lcp: { fill: "fill-chart-series-1", swatch: "bg-chart-series-1" },
  inp: { fill: "fill-chart-series-2", swatch: "bg-chart-series-2" },
  cls: { fill: "fill-chart-series-3", swatch: "bg-chart-series-3" },
  fcp: { fill: "fill-chart-series-4", swatch: "bg-chart-series-4" },
  ttfb: { fill: "fill-chart-series-5", swatch: "bg-chart-series-5" },
} as const satisfies Record<WebVitalName, { fill: string; swatch: string }>;

export const PAGE_LOAD_OP = "pageload";

export const N_PLUS_ONE_THRESHOLD = 5;

export const LIST_PAGE_SIZE = 50;

export const healthLabels: Record<PerformanceHealth, MessageDescriptor> = {
  normal: msg`Normal`,
  improved: msg`Improved`,
  degraded: msg`Degraded`,
  critical: msg`Critical`,
};

export const healthTones = {
  normal: { status: "neutral", dot: "info", chart: "story" },
  improved: { status: "success", dot: "success", chart: "story" },
  degraded: { status: "warning", dot: "warning", chart: "warning" },
  critical: { status: "danger", dot: "error", chart: "danger" },
} as const satisfies Record<PerformanceHealth, unknown>;

export const bandTones = {
  good: { dot: "debug", label: msg`Good`, swatch: "bg-chart-bar", text: "text-default" },
  needsImprovement: {
    dot: "warning",
    label: msg`Needs improvement`,
    swatch: chartSwatchClassNames.warning,
    text: "text-warning",
  },
  poor: {
    dot: "error",
    label: msg`Poor`,
    swatch: chartSwatchClassNames.danger,
    text: "text-danger",
  },
} as const satisfies Record<VitalBand, unknown>;

export const changeKinds = {
  slower: { label: msg`Slower`, health: "degraded" },
  failing: { label: msg`Failing`, health: "critical" },
  faster: { label: msg`Faster`, health: "improved" },
} as const satisfies Record<
  TransactionChange["kind"],
  { health: PerformanceHealth; label: MessageDescriptor }
>;
