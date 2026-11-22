import type { AlertRule } from "@/libs/api";

import type { AlertRuleStatus } from "../types";

interface GetAlertRuleStatusParams {
  now?: number;
  rule: Pick<AlertRule, "enabled" | "mutedUntil" | "phase">;
}

export const getAlertRuleStatus = ({
  rule,
  now = Date.now(),
}: GetAlertRuleStatusParams): AlertRuleStatus => {
  if (!rule.enabled) {
    return "disabled";
  }

  if (rule.mutedUntil && Date.parse(rule.mutedUntil) > now) {
    return "muted";
  }

  return rule.phase;
};
