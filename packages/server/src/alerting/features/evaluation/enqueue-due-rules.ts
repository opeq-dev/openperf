import { and, eq, inArray, isNull, lte, or } from "drizzle-orm";
import type { PgBoss } from "pg-boss";

import { alertRule, type Database } from "../../../platform/postgres";
import { alertQueues } from "../../libs/queue";
import type { EvaluateRuleJob } from "../../types";
import { evaluatedKinds } from "./constants";

interface EnqueueDueRulesParams {
  boss: PgBoss;
  database: Database;
  now?: Date;
}

export const enqueueDueRules = async (params: EnqueueDueRulesParams) => {
  const rules = await params.database
    .select({ id: alertRule.id })
    .from(alertRule)
    .where(
      and(
        eq(alertRule.enabled, true),
        inArray(alertRule.kind, evaluatedKinds),
        or(isNull(alertRule.mutedUntil), lte(alertRule.mutedUntil, params.now ?? new Date())),
      ),
    );

  if (rules.length > 0) {
    await params.boss.insert(
      alertQueues.evaluateRule,
      rules.map((rule) => ({
        data: { ruleId: rule.id } satisfies EvaluateRuleJob,
        singletonKey: rule.id,
      })),
    );
  }

  return rules.length;
};
