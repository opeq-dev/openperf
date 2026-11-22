import type { PgBoss } from "pg-boss";

import type { ClickhouseConnection } from "../../../platform/clickhouse";
import type { Database } from "../../../platform/postgres";
import { findAlertRule } from "../../libs/rules";
import { evaluateMetricRule } from "./evaluate-metric-rule";
import { evaluateSpikeRule } from "./evaluate-spike-rule";
import { isMetricKind } from "./is-metric-kind";

interface EvaluateAlertRuleParams {
  boss: Pick<PgBoss, "insert">;
  clickhouse: ClickhouseConnection;
  database: Database;
  now?: Date;
  ruleId: string;
}

export const evaluateAlertRule = async (params: EvaluateAlertRuleParams) => {
  const now = params.now ?? new Date();
  const entry = await findAlertRule(params.database, params.ruleId);

  if (!entry || !entry.rule.enabled || (entry.rule.mutedUntil && entry.rule.mutedUntil > now)) {
    return;
  }

  if (entry.rule.kind === "issue_spike") {
    await evaluateSpikeRule({ ...params, entry, now });
    return;
  }

  if (isMetricKind(entry.rule.kind)) {
    await evaluateMetricRule({ ...params, entry, now });
  }
};
