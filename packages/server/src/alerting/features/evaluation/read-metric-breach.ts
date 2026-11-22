import type { ClickhouseConnection } from "../../../platform/clickhouse";
import type { AlertRule } from "../../../platform/postgres";
import { isMetricSilent } from "./is-metric-silent";
import { isThresholdBreached } from "./is-threshold-breached";
import { readMetricValue } from "./read-metric-value";

interface ReadMetricBreachParams {
  clickhouse: Pick<ClickhouseConnection, "read">;
  now: Date;
  rule: AlertRule;
}

export const readMetricBreach = async (params: ReadMetricBreachParams) => {
  const value = await readMetricValue(params);

  if (value === null) {
    return { value, breached: (await isMetricSilent(params)) ? false : null };
  }

  return {
    value,
    breached:
      params.rule.threshold === null
        ? null
        : isThresholdBreached({
            comparison: params.rule.comparison ?? "above",
            threshold: params.rule.threshold,
            value,
          }),
  };
};
