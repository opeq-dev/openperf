import type { ClickhouseConnection } from "../../../platform/clickhouse";
import type { AlertRule } from "../../../platform/postgres";
import { SILENCE_MINUTES } from "./constants";
import { readMetricValue } from "./read-metric-value";

interface IsMetricSilentParams {
  clickhouse: Pick<ClickhouseConnection, "read">;
  now: Date;
  rule: AlertRule;
}

export const isMetricSilent = async (params: IsMetricSilentParams) => {
  return (
    (params.rule.windowMinutes ?? 0) >= SILENCE_MINUTES ||
    (await readMetricValue({
      ...params,
      rule: { ...params.rule, windowMinutes: SILENCE_MINUTES },
    })) === null
  );
};
