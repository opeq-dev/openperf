import { eq } from "drizzle-orm";

import {
  type AlertRule,
  alertRuleSubscriber,
  type Database,
  member,
  user,
} from "../../../platform/postgres";
import { insertTestUser } from "../../../testing";

interface InsertTestSubscriberParams {
  alertEmailEnabled?: boolean;
  database: Database;
  isMember?: boolean;
  rule: AlertRule;
}

export const insertTestSubscriber = async ({
  alertEmailEnabled = true,
  database,
  isMember = true,
  rule,
}: InsertTestSubscriberParams) => {
  const userId = await insertTestUser(database);
  await database.update(user).set({ alertEmailEnabled }).where(eq(user.id, userId));

  if (isMember) {
    await database.insert(member).values({
      id: crypto.randomUUID(),
      userId,
      organizationId: rule.organizationId,
      role: "member",
    });
  }

  await database.insert(alertRuleSubscriber).values({ ruleId: rule.id, userId });

  return userId;
};
