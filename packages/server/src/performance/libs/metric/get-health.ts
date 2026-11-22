import { CHANGE_RATIO, CRITICAL_RATIO } from "./constants";
import type { PerformanceHealth } from "./performance-metric-schema";
import type { HealthRule } from "./types";

interface GetHealthParams {
  previous: null | number;
  rule: HealthRule;
  value: number;
}

const getWorseRatio = ({ previous, rule, value }: GetHealthParams) => {
  const floor = rule.floor ?? 0;

  if (
    rule.better === "none" ||
    previous === null ||
    previous === value ||
    Math.max(value, previous) < floor
  ) {
    return 1;
  }

  return rule.better === "lower"
    ? value / Math.max(previous, floor)
    : previous / Math.max(value, floor);
};

export const getHealth = (params: GetHealthParams): PerformanceHealth => {
  const { rule, value } = params;
  const ratio = getWorseRatio(params);

  if (rule.critical?.(value) || ratio >= CRITICAL_RATIO) {
    return "critical";
  }

  if (rule.degraded?.(value) || ratio >= CHANGE_RATIO) {
    return "degraded";
  }

  return ratio <= 1 / CHANGE_RATIO ? "improved" : "normal";
};
