import { and, eq } from "drizzle-orm";
import type { PgBoss } from "pg-boss";

import type { ClickhouseConnection } from "../../../platform/clickhouse";
import { alertState, type Database } from "../../../platform/postgres";
import { createAlertEvent } from "../../libs/rules";
import type { AlertRuleEntry } from "../../types";
import { getAlertTransition } from "./get-alert-transition";
import { readMetricBreach } from "./read-metric-breach";
import { saveAlertState } from "./save-alert-state";

interface EvaluateMetricRuleParams {
  boss: Pick<PgBoss, "insert">;
  clickhouse: ClickhouseConnection;
  database: Database;
  entry: AlertRuleEntry;
  now: Date;
}

export const evaluateMetricRule = async (params: EvaluateMetricRuleParams) => {
  const { value, breached } = await readMetricBreach({
    clickhouse: params.clickhouse,
    rule: params.entry.rule,
    now: params.now,
  });

  return params.database.transaction(async (transaction) => {
    const [state] = await transaction
      .select()
      .from(alertState)
      .where(and(eq(alertState.ruleId, params.entry.rule.id), eq(alertState.subject, "")))
      .for("update");

    const transition = getAlertTransition({
      state: state ?? null,
      breached,
      rule: params.entry.rule,
      now: params.now,
    });

    await saveAlertState({
      transaction,
      ruleId: params.entry.rule.id,
      subject: "",
      state: transition,
      value,
      now: params.now,
    });

    if (!transition.event) {
      return null;
    }

    return createAlertEvent({
      boss: params.boss,
      transaction,
      entry: params.entry,
      type: transition.event,
      subject: "",
      now: params.now,
      dedupeKey: `${transition.event}:${params.entry.rule.id}:${(
        transition.firingSince ??
        state?.firingSince ??
        params.now
      ).toISOString()}`,
      value,
    });
  });
};
