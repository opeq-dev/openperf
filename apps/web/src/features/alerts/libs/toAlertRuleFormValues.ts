import type { AlertRuleDetail } from "@/libs/api";

import type { AlertRuleFormValues } from "../types";

export const toAlertRuleFormValues = (rule: AlertRuleDetail): AlertRuleFormValues => ({
  name: rule.name,
  projectId: rule.projectId,
  kind: rule.kind,
  environments: rule.environments,
  comparison: rule.comparison ?? "above",
  threshold: rule.threshold === null ? "" : String(rule.threshold),
  windowMinutes: rule.windowMinutes ?? 5,
  cooldownMinutes: rule.cooldownMinutes,
  notifyRecovery: rule.notifyRecovery,
  integrationIds: rule.integrationIds,
});
