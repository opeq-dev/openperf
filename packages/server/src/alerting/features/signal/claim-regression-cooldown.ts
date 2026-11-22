import { sql } from "drizzle-orm";

import { type AlertRule, alertState, type DatabaseTransaction } from "../../../platform/postgres";

interface ClaimRegressionCooldownParams {
  fingerprint: string;
  now: Date;
  rule: AlertRule;
  transaction: DatabaseTransaction;
}

export const claimRegressionCooldown = async (params: ClaimRegressionCooldownParams) => {
  const claimed = await params.transaction
    .insert(alertState)
    .values({
      ruleId: params.rule.id,
      subject: params.fingerprint,
      lastNotifiedAt: params.now,
      lastEvaluatedAt: params.now,
    })
    .onConflictDoUpdate({
      target: [alertState.ruleId, alertState.subject],
      set: { lastNotifiedAt: params.now, lastEvaluatedAt: params.now },
      setWhere: sql`${alertState.lastNotifiedAt} is null or ${alertState.lastNotifiedAt} <= ${new Date(
        params.now.getTime() - params.rule.cooldownMinutes * 60_000,
      ).toISOString()}`,
    })
    .returning({ ruleId: alertState.ruleId });

  return claimed.length > 0;
};
