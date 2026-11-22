import type { AlertTone } from "../../../integrations";
import type { AlertEventType, AlertRuleKind } from "../../../platform/postgres";

export const metricLabels: Partial<Record<AlertRuleKind, string>> = {
  error_count: "Error count",
  failure_rate: "Failure rate",
  p95_latency: "P95 latency",
  issue_spike: "Events",
};

export const eventTones: Record<AlertEventType, AlertTone> = {
  new: "firing",
  regressed: "firing",
  spike: "firing",
  firing: "firing",
  resolved: "resolved",
  test: "info",
};

export const alertEmailDots = {
  firing: { tone: "danger", label: "Firing" },
  resolved: { tone: "success", label: "Resolved" },
  info: { tone: "accent", label: "Test" },
} as const satisfies Record<AlertTone, { label: string; tone: string }>;
