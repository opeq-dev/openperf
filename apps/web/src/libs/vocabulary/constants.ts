import type { ErrorGroupStatus, SpanStatus, WebVitalName } from "@openperf/shared";

import type {
  AlertDelivery,
  AlertEvent,
  AlertRule,
  ErrorHandledFilter,
  Platform,
  ReleaseStatus,
} from "@/libs/api";

export const spanStatusLabels: Record<SpanStatus, string> = {
  unset: "Unset",
  ok: "OK",
  error: "Error",
};

export const platformLabels: Record<Platform, string> = {
  server: "Server",
  browser: "Browser",
  mobile: "Mobile",
  unknown: "Unknown",
};

export const errorStatusLabels: Record<ErrorGroupStatus, string> = {
  unresolved: "Unresolved",
  regressed: "Regressed",
  resolved: "Resolved",
  archived: "Archived",
  ignored: "Ignored",
};

export const handledLabels: Record<ErrorHandledFilter, string> = {
  handled: "Yes",
  unhandled: "No",
};

export const handledStateLabels: Record<ErrorHandledFilter, string> = {
  handled: "Handled",
  unhandled: "Unhandled",
};

export const releaseStatusLabels: Record<ReleaseStatus, string> = {
  pending: "Pending",
  healthy: "Healthy",
  degraded: "Degraded",
  regressed: "Regressed",
};

export const alertDeliveryStatusLabels: Record<AlertDelivery["status"], string> = {
  pending: "Sending",
  sent: "Sent",
  failed: "Failed",
  skipped: "Skipped",
};

export const alertEventTypeLabels: Record<AlertEvent["type"], string> = {
  new: "New error",
  regressed: "Regression",
  spike: "Spike",
  firing: "Firing",
  resolved: "Resolved",
  test: "Test",
};

export const alertRuleStatusLabels: Record<"disabled" | "muted" | AlertRule["phase"], string> = {
  ok: "Watching",
  firing: "Firing",
  muted: "Muted",
  disabled: "Disabled",
};

export const vitalLabels: Record<WebVitalName, string> = {
  lcp: "LCP",
  fcp: "FCP",
  cls: "CLS",
  inp: "INP",
  ttfb: "TTFB",
};

export const vitalTitles: Record<WebVitalName, string> = {
  lcp: "Largest Contentful Paint",
  fcp: "First Contentful Paint",
  cls: "Cumulative Layout Shift",
  inp: "Interaction to Next Paint",
  ttfb: "Time to First Byte",
};
