import type { AlertRule } from "../../../platform/postgres";

interface BuildWindowParametersParams {
  now: Date;
  rule: AlertRule;
}

export const buildWindowParameters = (params: BuildWindowParametersParams) => ({
  projectId: params.rule.projectId,
  environments: params.rule.environments,
  from: new Date(params.now.getTime() - (params.rule.windowMinutes ?? 5) * 60_000).toISOString(),
  to: params.now.toISOString(),
});
