import { webhookDelivery } from "@openperf/server/postgres";
import { createTestDatabase } from "@openperf/server/testing";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vite-plus/test";

import { createTestApp, createTestTenant, TEST_API_DATABASE_URL } from "../../testing";

const app = await createTestApp();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);

afterAll(async () => {
  await app.close();
  await client.close();
});

const owner = await createTestTenant(app);
const other = await createTestTenant(app);

const createWebhook = (payload: Record<string, unknown>) =>
  owner.request({ method: "POST", url: "/api/v1/webhooks", payload });

describe("webhooks", () => {
  it("should create a webhook and show its signing secret to the owner", async () => {
    const created = await createWebhook({
      url: "https://hooks.example.com/openperf",
      events: ["release.created", "alert.firing"],
    });

    expect(created.statusCode).toBe(201);

    const { id } = created.json<{ id: string }>();
    const detail = await owner.request({ url: `/api/v1/webhooks/${id}` });

    const body = detail.json<{ secret: string }>();

    expect(body).toMatchObject({
      url: "https://hooks.example.com/openperf",
      events: ["release.created", "alert.firing"],
      enabled: true,
    });
    expect(body.secret).toMatch(/^whsec_/u);
  });

  it("should keep the signing secret out of the list and the created webhook", async () => {
    const created = await createWebhook({
      url: "https://hooks.example.com/listed",
      events: ["release.created"],
    });
    const listed = await owner.request({ url: "/api/v1/webhooks" });
    expect(created.json()).not.toHaveProperty("secret");
    expect(listed.json<object[]>().some((webhook) => "secret" in webhook)).toBe(false);
  });

  it("should not show a webhook of another organization", async () => {
    const { id } = (
      await createWebhook({ url: "https://hooks.example.com/other", events: ["alert.firing"] })
    ).json<{ id: string }>();

    const response = await other.request({ url: `/api/v1/webhooks/${id}` });

    expect(response.json()).toMatchObject({ code: "WEBHOOK_NOT_FOUND" });
  });

  it("should queue a test delivery that shows up in the delivery log", async () => {
    const { id } = (
      await createWebhook({ url: "https://hooks.example.com/test", events: ["alert.firing"] })
    ).json<{ id: string }>();

    const queued = await owner.request({ method: "POST", url: `/api/v1/webhooks/${id}/test` });
    const deliveries = await owner.request({ url: `/api/v1/webhooks/${id}/deliveries` });

    expect(queued.statusCode).toBe(202);
    expect(deliveries.json()).toMatchObject({
      data: [{ eventType: "webhook.test", status: "pending" }],
      nextCursor: null,
    });
  });

  it("should send release webhooks when a project joins a release", async () => {
    const { id } = (
      await createWebhook({
        url: "https://hooks.example.com/releases",
        events: ["release.created"],
      })
    ).json<{ id: string }>();

    await owner.request({
      method: "PUT",
      url: `/api/v1/releases/by-version/webhook-1.0.0/projects/${owner.projectId}`,
      payload: {},
    });

    const deliveries = await database
      .select()
      .from(webhookDelivery)
      .where(eq(webhookDelivery.webhookId, id));

    expect(deliveries).toMatchObject([
      {
        eventType: "release.created",
        payload: { data: { release: { version: "webhook-1.0.0" } } },
      },
    ]);
  });

  it("should reset the failure count when the owner enables the webhook again", async () => {
    const { id } = (
      await createWebhook({ url: "https://hooks.example.com/again", events: ["alert.firing"] })
    ).json<{ id: string }>();

    await owner.request({
      method: "PATCH",
      url: `/api/v1/webhooks/${id}`,
      payload: { enabled: false },
    });
    const enabled = await owner.request({
      method: "PATCH",
      url: `/api/v1/webhooks/${id}`,
      payload: { enabled: true },
    });

    expect(enabled.json()).toMatchObject({ enabled: true, consecutiveFailures: 0 });
  });

  it("should delete a webhook", async () => {
    const { id } = (
      await createWebhook({ url: "https://hooks.example.com/delete", events: ["alert.firing"] })
    ).json<{ id: string }>();

    await owner.request({ method: "DELETE", url: `/api/v1/webhooks/${id}` });
    const response = await owner.request({ url: `/api/v1/webhooks/${id}` });

    expect(response.statusCode).toBe(404);
  });

  it.each([
    { method: "PATCH", path: "", payload: { enabled: false } },
    { method: "DELETE", path: "" },
    { method: "POST", path: "/test" },
    { method: "GET", path: "/deliveries" },
  ] as const)(
    "should answer 404 to $method $path on a webhook of another organization",
    async ({ method, path, payload }) => {
      const { id } = (
        await createWebhook({ url: "https://hooks.example.com/foreign", events: ["alert.firing"] })
      ).json<{ id: string }>();
      const response = await other.request({
        method,
        url: `/api/v1/webhooks/${id}${path}`,
        ...(payload ? { payload } : {}),
      });
      const detail = await owner.request({ url: `/api/v1/webhooks/${id}` });
      expect(response.json()).toMatchObject({ code: "WEBHOOK_NOT_FOUND" });
      expect(detail.json()).toMatchObject({ enabled: true });
    },
  );
});
