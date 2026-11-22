import type { PgBoss } from "pg-boss";
import { ulid } from "ulid";

import type { Database } from "../../../platform/postgres";
import { createAlertEvent, findAlertRule } from "../../libs/rules";

interface SendRuleTestParams {
  boss: PgBoss;
  database: Database;
  ruleId: string;
}

export const sendRuleTest = async (params: SendRuleTestParams) => {
  const entry = await findAlertRule(params.database, params.ruleId);

  if (!entry) {
    return null;
  }

  return params.database.transaction((transaction) =>
    createAlertEvent({
      boss: params.boss,
      transaction,
      entry,
      type: "test",
      subject: "",
      now: new Date(),
      dedupeKey: `test:${entry.rule.id}:${ulid()}`,
      value: null,
    }),
  );
};
