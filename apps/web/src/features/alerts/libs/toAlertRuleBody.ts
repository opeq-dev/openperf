import type { AlertRuleCreate } from "@/libs/api";

import { signalKinds } from "../constants";
import type { AlertRuleFormValues } from "../types";

export const toAlertRuleBody = (values: AlertRuleFormValues): AlertRuleCreate => {
  const signal = signalKinds.includes(values.kind);

  return {
    name: values.name.trim(),
    projectId: values.projectId,
    kind: values.kind,
    environments: values.environments,
    comparison: signal || values.kind === "issue_spike" ? null : values.comparison,
    threshold: signal ? null : Number(values.threshold),
    windowMinutes: signal ? null : values.windowMinutes,
    cooldownMinutes: values.cooldownMinutes,
    notifyRecovery: signal ? false : values.notifyRecovery,
    integrationIds: values.integrationIds,
  };
};
