import { eq, sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vite-plus/test";

import { IntegrationError } from "../../../integrations";
import type { EmailConfig } from "../../../platform/email";
import type { Fetcher } from "../../../platform/http";
import {
  alertEvent,
  alertRule,
  createBoss,
  integration,
  notificationDelivery,
  user,
} from "../../../platform/postgres";
import { createTestDatabase, insertTestProject, insertTestUser } from "../../../testing";
import { alertQueues, DELIVERY_ATTEMPTS } from "../../libs/queue";
import { createTestIntegrations } from "../../libs/testing";
import { deliverNotification } from "./deliver-notification";

const { client, database } = createTestDatabase();
const boss = createBoss({ client });

beforeAll(() => boss.start());

afterAll(async () => {
  await boss.stop({ graceful: false });
  await client.close();
});

interface InsertDeliveryParams {
  alertEmailEnabled?: boolean;
  attempts?: number;
  channel?: "email" | "slack";
  integrationStatus?: "active" | "error";
}

const insertDelivery = async (params: InsertDeliveryParams = {}) => {
  const projectId = await insertTestProject(database);
  const userId = await insertTestUser(database);
  await database
    .update(user)
    .set({ alertEmailEnabled: params.alertEmailEnabled ?? true })
    .where(eq(user.id, userId));

  const [rule] = await database
    .insert(alertRule)
    .values({ organizationId: projectId, projectId, name: "Checkout errors", kind: "error_count" })
    .returning({ id: alertRule.id });
  const [linked] = await database
    .insert(integration)
    .values({
      organizationId: projectId,
      provider: "slack",
      name: "#alerts",
      externalId: crypto.randomUUID(),
      credentials: "sealed-credentials",
      status: params.integrationStatus ?? "active",
    })
    .returning({ id: integration.id });

  if (!rule || !linked) {
    throw new Error("Expected a rule and an integration");
  }

  const [event] = await database
    .insert(alertEvent)
    .values({
      organizationId: projectId,
      projectId,
      ruleId: rule.id,
      type: "firing",
      dedupeKey: crypto.randomUUID(),
      snapshot: {
        ruleName: "Checkout errors",
        kind: "error_count",
        projectId,
        projectName: "Storefront",
        environments: [],
        value: 12,
        threshold: 10,
        comparison: "above",
        windowMinutes: 15,
        group: null,
      },
    })
    .returning({ id: alertEvent.id });

  if (!event) {
    throw new Error("Expected an alert event");
  }

  const channel = params.channel ?? "slack";
  const [delivery] = await database
    .insert(notificationDelivery)
    .values({
      eventId: event.id,
      channel,
      attempts: params.attempts ?? 0,
      ...(channel === "email" ? { userId } : { integrationId: linked.id }),
    })
    .returning({ id: notificationDelivery.id });

  if (!delivery) {
    throw new Error("Expected a delivery");
  }

  return { deliveryId: delivery.id, integrationId: linked.id };
};

interface DeliverParams {
  deliveryId: string;
  email?: EmailConfig;
  fetch?: Fetcher;
  integrations?: ReturnType<typeof createTestIntegrations>;
}

const deliverWith = ({
  deliveryId,
  email = {},
  fetch,
  integrations = createTestIntegrations(),
}: DeliverParams) =>
  deliverNotification({
    boss,
    database,
    deliveryId,
    ...(fetch ? { fetch } : {}),
    config: {
      appOrigin: "https://app.openperf.test",
      email,
      integrations: integrations.integrations,
    },
  });

const deliver = (deliveryId: string, integrations = createTestIntegrations()) =>
  deliverWith({ deliveryId, integrations });

const resend = { RESEND_API_KEY: "re_test", EMAIL_FROM: "alerts@openperf.test" };

const readDelivery = async (deliveryId: string) =>
  (
    await database
      .select()
      .from(notificationDelivery)
      .where(eq(notificationDelivery.id, deliveryId))
  )[0];

const readIntegration = async (integrationId: string) =>
  (await database.select().from(integration).where(eq(integration.id, integrationId)))[0];

const failingIntegrations = (error: IntegrationError) => {
  const integrations = createTestIntegrations();
  integrations.send.mockRejectedValue(error);

  return integrations;
};

describe("deliverNotification", () => {
  it("should send the alert and record a healthy integration", async () => {
    const { deliveryId, integrationId } = await insertDelivery();
    const integrations = createTestIntegrations();
    await deliver(deliveryId, integrations);
    expect(integrations.send).toHaveBeenCalledOnce();
    expect(await readDelivery(deliveryId)).toMatchObject({
      status: "sent",
      attempts: 1,
      error: null,
    });
    expect((await readDelivery(deliveryId))?.sentAt).toBeInstanceOf(Date);
    expect(await readIntegration(integrationId)).toMatchObject({
      status: "active",
      lastError: null,
    });
    expect((await readIntegration(integrationId))?.lastDeliveredAt).toBeInstanceOf(Date);
  });

  it("should not send a delivery twice", async () => {
    const { deliveryId } = await insertDelivery();
    await deliver(deliveryId);
    const integrations = createTestIntegrations();
    await deliver(deliveryId, integrations);
    expect(integrations.send).not.toHaveBeenCalled();
  });

  it("should fail the delivery and disconnect the integration on a permanent error", async () => {
    const { deliveryId, integrationId } = await insertDelivery();
    await deliver(
      deliveryId,
      failingIntegrations(new IntegrationError("permanent", "channel_not_found")),
    );
    expect(await readDelivery(deliveryId)).toMatchObject({
      status: "failed",
      attempts: 1,
      error: "channel_not_found",
    });
    expect(await readIntegration(integrationId)).toMatchObject({
      status: "error",
      lastError: "channel_not_found",
    });
  });

  it("should reschedule a rate limited delivery after the advertised wait", async () => {
    const { deliveryId } = await insertDelivery();
    const before = Date.now();
    await deliver(
      deliveryId,
      failingIntegrations(new IntegrationError("rate_limited", "slow down", 120)),
    );
    expect(await readDelivery(deliveryId)).toMatchObject({
      status: "pending",
      attempts: 1,
      error: "slow down",
    });
    const [job] = await database.execute<{ start_after: Date }>(
      sql`SELECT start_after FROM pgboss.job WHERE name = ${alertQueues.deliver} AND data->>'deliveryId' = ${deliveryId}`,
    );
    expect(new Date(job?.start_after ?? 0).getTime()).toBeGreaterThanOrEqual(before + 119_000);
  });

  it("should count a retryable failure and hand the retry back to the queue", async () => {
    const { deliveryId, integrationId } = await insertDelivery();
    await expect(
      deliver(deliveryId, failingIntegrations(new IntegrationError("retryable", "timeout"))),
    ).rejects.toThrow("timeout");
    expect(await readDelivery(deliveryId)).toMatchObject({ status: "pending", attempts: 1 });
    expect((await readIntegration(integrationId))?.status).toBe("active");
  });

  it("should give up once the last attempt fails", async () => {
    const { deliveryId, integrationId } = await insertDelivery({ attempts: DELIVERY_ATTEMPTS - 1 });
    await deliver(deliveryId, failingIntegrations(new IntegrationError("retryable", "timeout")));
    expect(await readDelivery(deliveryId)).toMatchObject({
      status: "failed",
      attempts: DELIVERY_ATTEMPTS,
    });
    expect(await readIntegration(integrationId)).toMatchObject({
      status: "active",
      lastError: "timeout",
    });
  });

  it("should skip a delivery through a disconnected integration and leave the integration as is", async () => {
    const { deliveryId, integrationId } = await insertDelivery({ integrationStatus: "error" });
    const integrations = createTestIntegrations();
    await deliver(deliveryId, integrations);
    expect(integrations.send).not.toHaveBeenCalled();
    expect(await readDelivery(deliveryId)).toMatchObject({
      status: "skipped",
      error: "Integration is disconnected",
      attempts: 0,
    });
    expect(await readIntegration(integrationId)).toMatchObject({
      status: "error",
      lastDeliveredAt: null,
    });
  });

  it("should email the alert through Resend", async () => {
    const { deliveryId } = await insertDelivery({ channel: "email" });
    const fetch = vi.fn<Fetcher>(() => Promise.resolve(new Response("{}")));
    await deliverWith({ deliveryId, email: resend, fetch });
    expect(fetch).toHaveBeenCalledOnce();
    expect(await readDelivery(deliveryId)).toMatchObject({ status: "sent", attempts: 1 });
  });

  it.each([
    {
      name: "the subscriber turned alert emails off",
      alertEmailEnabled: false,
      email: resend,
      error: "Email alerts are turned off",
    },
    {
      name: "email is not configured",
      alertEmailEnabled: true,
      email: {},
      error: "Email is not configured",
    },
  ])("should skip an email delivery when $name", async ({ alertEmailEnabled, email, error }) => {
    const { deliveryId } = await insertDelivery({ channel: "email", alertEmailEnabled });
    const fetch = vi.fn<Fetcher>(() => Promise.resolve(new Response("{}")));
    await deliverWith({ deliveryId, email, fetch });
    expect(fetch).not.toHaveBeenCalled();
    expect(await readDelivery(deliveryId)).toMatchObject({ status: "skipped", error });
  });
});
