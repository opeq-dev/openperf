import { afterAll, beforeAll, describe, expect, it, vi } from "bun:test";

import { eq } from "drizzle-orm";

import {
  type AlertRule,
  alertRuleIntegration,
  createBoss,
  integration,
  notificationDelivery,
  webhookDelivery,
} from "../../../platform/postgres";
import { createTestDatabase } from "../../../testing";
import { insertTestWebhook } from "../../../webhooks/libs/testing";
import { insertTestAlertRule, insertTestSubscriber } from "../testing";
import { createAlertEvent } from "./create-alert-event";

const { client, database } = createTestDatabase();
const boss = createBoss({ client });

beforeAll(() => boss.start());

afterAll(async () => {
  await boss.stop({ graceful: false });
  await client.close();
});

const create = (rule: AlertRule, overrides: Partial<Parameters<typeof createAlertEvent>[0]> = {}) =>
  database.transaction((transaction) =>
    createAlertEvent({
      boss,
      transaction,
      entry: { rule, projectName: "Storefront" },
      type: "firing",
      subject: "",
      dedupeKey: crypto.randomUUID(),
      now: new Date(),
      value: 3,
      ...overrides,
    }),
  );

const readDeliveries = (eventId: string) =>
  database
    .select({
      channel: notificationDelivery.channel,
      userId: notificationDelivery.userId,
      integrationId: notificationDelivery.integrationId,
    })
    .from(notificationDelivery)
    .where(eq(notificationDelivery.eventId, eventId));

const linkIntegration = async (rule: AlertRule, provider: "github" | "linear" | "slack") => {
  const [linked] = await database
    .insert(integration)
    .values({
      organizationId: rule.organizationId,
      provider,
      name: provider,
      externalId: crypto.randomUUID(),
      credentials: "sealed-credentials",
    })
    .returning({ id: integration.id });

  await database
    .insert(alertRuleIntegration)
    .values({ ruleId: rule.id, integrationId: linked?.id ?? "" });

  return linked?.id ?? null;
};

describe("createAlertEvent", () => {
  it("should email only subscribers who are still members with alert emails on", async () => {
    const rule = await insertTestAlertRule(database);
    const subscriber = await insertTestSubscriber({ database, rule });
    await insertTestSubscriber({ database, rule, isMember: false });
    await insertTestSubscriber({ database, rule, alertEmailEnabled: false });

    expect(await readDeliveries((await create(rule)) ?? "")).toEqual([
      { channel: "email", userId: subscriber, integrationId: null },
    ]);
  });

  it("should deliver only through linked alert integrations", async () => {
    const rule = await insertTestAlertRule(database);
    const slack = await linkIntegration(rule, "slack");
    await linkIntegration(rule, "github");
    await linkIntegration(rule, "linear");

    expect(await readDeliveries((await create(rule)) ?? "")).toEqual([
      { channel: "slack", userId: null, integrationId: slack },
    ]);
  });

  it("should create the event without queueing anything when nobody listens", async () => {
    const rule = await insertTestAlertRule(database);
    const insert = vi.spyOn(boss, "insert");

    const eventId = await create(rule);

    expect(eventId).toEqual(expect.any(String));
    expect(await readDeliveries(eventId ?? "")).toEqual([]);
    expect(insert).not.toHaveBeenCalled();
    insert.mockRestore();
  });

  it.each([
    { type: "firing" as const, expected: 1 },
    { type: "test" as const, expected: 0 },
  ])("should publish $expected webhooks for a $type event", async ({ type, expected }) => {
    const rule = await insertTestAlertRule(database);
    const target = await insertTestWebhook(database, {
      organizationId: rule.organizationId,
      events: ["alert.firing", "alert.resolved"],
    });

    await create(rule, { type });

    expect(
      await database.select().from(webhookDelivery).where(eq(webhookDelivery.webhookId, target.id)),
    ).toHaveLength(expected);
  });

  it("should return null and queue nothing for a duplicate dedupe key", async () => {
    const rule = await insertTestAlertRule(database);
    await insertTestSubscriber({ database, rule });
    const dedupeKey = crypto.randomUUID();
    await create(rule, { dedupeKey });
    const insert = vi.spyOn(boss, "insert");

    expect(await create(rule, { dedupeKey })).toBeNull();
    expect(insert).not.toHaveBeenCalled();
    insert.mockRestore();
  });
});
