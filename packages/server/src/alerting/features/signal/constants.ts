import type { IssueSignal } from "../../../errors";
import { type AlertRuleKind, alertRuleKinds } from "../../../platform/postgres";

export const MAX_ISSUE_EVENTS_PER_HOUR = 30;

export const signalKindByRule: Record<AlertRuleKind, IssueSignal["kind"] | null> = {
  new_issue: "new",
  regression: "regressed",
  issue_spike: null,
  error_count: null,
  failure_rate: null,
  p95_latency: null,
};

export const signalKinds = alertRuleKinds.filter((kind) => signalKindByRule[kind] !== null);
