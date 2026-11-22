import { randomBytes } from "node:crypto";

import { MAX_WEBHOOK_FAILURES } from "@openperf/shared";
import { eq } from "drizzle-orm";
import type { PgBoss } from "pg-boss";
import { ulid } from "ulid";
import { afterAll, beforeAll, describe, expect, it, vi } from "vite-plus/test";

import { createBoss, webhook, webhookDelivery } from "../../../platform/postgres";
import { createTestDatabase, insertTestProject } from "../../../testing";
import { DELIVERY_ATTEMPTS } from "../../libs/queue";
import { generateWebhookSecret, sealWebhookSecret } from "../../libs/secret";
import { insertTestWebhook } from "../../libs/testing";
import { publishWebhookEvent, sendWebhookTest } from "../publish";
import { deliverWebhook } from "./deliver-webhook";
import type { WebhookFetcher } from "./types";

const { client, database } = createTestDatabase();
const boss = createBoss({ client });
const key = randomBytes(32).toString("base64");
const lookup = () => Promise.resolve([{ address: "93.184.216.34", family: 4 }]);

beforeAll(() => boss.start());

afterAll(async () => {
  await boss.stop({ graceful: false });
  await client.close();
});

const insertWebhook = (organizationId: string, values: Partial<typeof webhook.$inferInsert> = {}) =>
  insertTestWebhook(database, {
    organizationId,
    secret: sealWebhookSecret({ key, secret: generateWebhookSecret() }),
    ...values,
  });

const publish = (projectId: string) =>
  database.transaction((transaction) =>
    publishWebhookEvent({
      transaction,
      boss,
      projectId,
      type: "release.created",
      dedupeKey: `release:${projectId}`,
      data: {
        release: {
          id: "release",
          version: "1.0.0",
          projectVersion: "1.0.0",
          ref: null,
          url: null,
          releasedAt: null,
        },
      },
    }),
  );

const readDeliveries = (webhookId: string) =>
  database.select().from(webhookDelivery).where(eq(webhookDelivery.webhookId, webhookId));

const readWebhook = async (webhookId: string) =>
  (await database.select().from(webhook).where(eq(webhook.id, webhookId)))[0];

const deliver = (deliveryId: string, fetch: WebhookFetcher) =>
  deliverWebhook({ database, deliveryId, encryptionKey: key, fetch, lookup });

const publishOne = async (values?: Partial<typeof webhook.$inferInsert>) => {
  const projectId = await insertTestProject(database);
  const target = await insertWebhook(projectId, values);
  await publish(projectId);
  const [delivery] = await readDeliveries(target.id);
  return { target, deliveryId: delivery?.id ?? "" };
};

const exhaustAttempts = (deliveryId: string) =>
  database
    .update(webhookDelivery)
    .set({ attempts: DELIVERY_ATTEMPTS - 1 })
    .where(eq(webhookDelivery.id, deliveryId));

describe("publishWebhookEvent", () => {
  it("should create one delivery per subscribed webhook and skip the rest", async () => {
    const projectId = await insertTestProject(database);
    const otherProjectId = await insertTestProject(database);
    const subscribed = await insertWebhook(projectId);
    const otherEvent = await insertWebhook(projectId, { events: ["alert.firing"] });
    const otherOrganization = await insertWebhook(otherProjectId);
    const disabled = await insertWebhook(projectId, { enabled: false });

    expect(await publish(projectId)).toBe(1);
    expect(await readDeliveries(subscribed.id)).toHaveLength(1);
    expect(await readDeliveries(otherEvent.id)).toHaveLength(0);
    expect(await readDeliveries(otherOrganization.id)).toHaveLength(0);
    expect(await readDeliveries(disabled.id)).toHaveLength(0);
  });

  it("should not create a second delivery for the same event", async () => {
    const projectId = await insertTestProject(database);
    const target = await insertWebhook(projectId);

    await publish(projectId);
    expect(await publish(projectId)).toBe(0);
    expect(await readDeliveries(target.id)).toHaveLength(1);
  });
});

describe("deliverWebhook", () => {
  it("should mark the delivery sent and reset the failure count", async () => {
    const { target, deliveryId } = await publishOne({ consecutiveFailures: 3 });
    const fetch = vi.fn<WebhookFetcher>(() => Promise.resolve(new Response("ok")));

    await deliver(deliveryId, fetch);

    expect(fetch).toHaveBeenCalledOnce();
    expect((await readDeliveries(target.id))[0]).toMatchObject({
      status: "sent",
      attempts: 1,
      responseStatus: 200,
    });
    expect(await readWebhook(target.id)).toMatchObject({ consecutiveFailures: 0, lastError: null });
  });

  it("should keep the delivery pending and hand a failed attempt back to the queue", async () => {
    const { target, deliveryId } = await publishOne();

    await expect(
      deliver(deliveryId, () => Promise.resolve(new Response("down", { status: 503 }))),
    ).rejects.toThrow("503");

    expect((await readDeliveries(target.id))[0]).toMatchObject({ status: "pending", attempts: 1 });
    expect((await readWebhook(target.id))?.consecutiveFailures).toBe(0);
  });

  it("should disable the webhook after too many failed deliveries in a row", async () => {
    const { target, deliveryId } = await publishOne({
      consecutiveFailures: MAX_WEBHOOK_FAILURES - 1,
    });
    await exhaustAttempts(deliveryId);

    await deliver(deliveryId, () => Promise.resolve(new Response("gone", { status: 410 })));

    expect((await readDeliveries(target.id))[0]).toMatchObject({ status: "failed" });
    const disabled = await readWebhook(target.id);

    expect(disabled).toMatchObject({ enabled: false, consecutiveFailures: MAX_WEBHOOK_FAILURES });
    expect(disabled?.lastError).toContain("410");
  });

  it("should not count a failed test delivery against the webhook", async () => {
    const projectId = await insertTestProject(database);
    const target = await insertWebhook(projectId, {
      consecutiveFailures: MAX_WEBHOOK_FAILURES - 1,
    });
    await sendWebhookTest({ database, boss, webhookId: target.id });
    const [delivery] = await readDeliveries(target.id);
    await exhaustAttempts(delivery?.id ?? "");

    await deliver(delivery?.id ?? "", () => Promise.resolve(new Response("down", { status: 500 })));

    expect((await readDeliveries(target.id))[0]).toMatchObject({ status: "failed" });
    expect(await readWebhook(target.id)).toMatchObject({
      enabled: true,
      consecutiveFailures: MAX_WEBHOOK_FAILURES - 1,
    });
  });

  it("should fail a pending delivery without a request once the webhook is disabled", async () => {
    const { target, deliveryId } = await publishOne();
    await database.update(webhook).set({ enabled: false }).where(eq(webhook.id, target.id));
    const fetch = vi.fn<WebhookFetcher>(() => Promise.resolve(new Response("ok")));

    await deliver(deliveryId, fetch);

    expect(fetch).not.toHaveBeenCalled();
    expect((await readDeliveries(target.id))[0]).toMatchObject({ status: "failed" });
  });

  it.each([{ status: "sent" as const }, { status: "failed" as const }])(
    "should not send a delivery that is already $status",
    async ({ status }) => {
      const { deliveryId } = await publishOne();
      await database
        .update(webhookDelivery)
        .set({ status })
        .where(eq(webhookDelivery.id, deliveryId));
      const fetch = vi.fn<WebhookFetcher>(() => Promise.resolve(new Response("ok")));

      await deliver(deliveryId, fetch);

      expect(fetch).not.toHaveBeenCalled();
    },
  );

  it("should do nothing for an unknown delivery", async () => {
    const fetch = vi.fn<WebhookFetcher>(() => Promise.resolve(new Response("ok")));

    await expect(deliver(ulid(), fetch)).resolves.toBeUndefined();

    expect(fetch).not.toHaveBeenCalled();
  });

  it("should fail the delivery on the first attempt when the failure is final", async () => {
    const { target, deliveryId } = await publishOne();

    await deliverWebhook({
      database,
      deliveryId,
      encryptionKey: key,
      fetch: () => Promise.resolve(new Response("ok")),
      lookup: () => Promise.resolve([{ address: "10.0.0.1", family: 4 }]),
    });

    expect((await readDeliveries(target.id))[0]).toMatchObject({ status: "failed", attempts: 1 });
    expect((await readWebhook(target.id))?.consecutiveFailures).toBe(1);
  });

  it("should send a test delivery while the webhook is disabled", async () => {
    const projectId = await insertTestProject(database);
    const target = await insertWebhook(projectId, { enabled: false });
    await sendWebhookTest({ database, boss, webhookId: target.id });
    const [delivery] = await readDeliveries(target.id);

    await deliver(delivery?.id ?? "", () => Promise.resolve(new Response("ok")));

    expect((await readDeliveries(target.id))[0]).toMatchObject({ status: "sent" });
  });

  it("should keep the failure count after a successful test delivery", async () => {
    const projectId = await insertTestProject(database);
    const target = await insertWebhook(projectId, { consecutiveFailures: 3 });
    await sendWebhookTest({ database, boss, webhookId: target.id });
    const [delivery] = await readDeliveries(target.id);

    await deliver(delivery?.id ?? "", () => Promise.resolve(new Response("ok")));

    expect(await readWebhook(target.id)).toMatchObject({
      consecutiveFailures: 3,
      lastDeliveredAt: null,
    });
  });
});

describe("sendWebhookTest", () => {
  it("should queue nothing for an unknown webhook", async () => {
    const insert = vi.fn<PgBoss["insert"]>();

    await sendWebhookTest({ database, boss: { insert }, webhookId: ulid() });

    expect(insert).not.toHaveBeenCalled();
  });
});
