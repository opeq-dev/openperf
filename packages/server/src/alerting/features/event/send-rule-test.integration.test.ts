import { eq } from "drizzle-orm";
import { ulid } from "ulid";
import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";

import { alertEvent, createBoss, notificationDelivery } from "../../../platform/postgres";
import { createTestDatabase } from "../../../testing";
import { insertTestAlertRule, insertTestSubscriber } from "../../libs/testing";
import { sendRuleTest } from "./send-rule-test";

const { client, database } = createTestDatabase();
const boss = createBoss({ client });

beforeAll(() => boss.start());

afterAll(async () => {
  await boss.stop({ graceful: false });
  await client.close();
});

describe("sendRuleTest", () => {
  it("should return null for an unknown rule", async () => {
    expect(await sendRuleTest({ boss, database, ruleId: ulid() })).toBeNull();
  });

  it("should deliver a test event to the rule subscribers", async () => {
    const rule = await insertTestAlertRule(database);
    const subscriber = await insertTestSubscriber({ database, rule });

    const eventId = await sendRuleTest({ boss, database, ruleId: rule.id });

    expect(
      await database
        .select({ type: alertEvent.type, userId: notificationDelivery.userId })
        .from(notificationDelivery)
        .innerJoin(alertEvent, eq(alertEvent.id, notificationDelivery.eventId))
        .where(eq(alertEvent.id, eventId ?? "")),
    ).toEqual([{ type: "test", userId: subscriber }]);
  });
});
