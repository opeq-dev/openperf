import type { AlertRuleKind } from "../../../platform/postgres";

export const formatMetricValue = (kind: AlertRuleKind | null, value: number) => {
  if (kind === "failure_rate") {
    return `${Number(value.toFixed(2))}%`;
  }

  if (kind === "p95_latency") {
    return `${Math.round(value)} ms`;
  }

  return String(Math.round(value));
};
