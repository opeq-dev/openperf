import { createTestDatabase } from "@openperf/server/testing";
import { afterAll, describe, expect, it } from "vite-plus/test";

import {
  createTestApp,
  createTestTenants,
  insertTestIntegration,
  TEST_API_DATABASE_URL,
} from "../../testing";

const app = await createTestApp();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);

afterAll(async () => {
  await app.close();
  await client.close();
});

const { owner, outsider, teammate } = await createTestTenants({ app, role: "member" });

const buildRule = (overrides: Record<string, unknown> = {}) => ({
  projectId: owner.projectId,
  name: "Checkout errors",
  kind: "error_count",
  comparison: "above",
  threshold: 10,
  windowMinutes: 15,
  ...overrides,
});

const createRule = (payload: Record<string, unknown>) =>
  owner.request({ method: "POST", url: "/api/v1/alert-rules", payload });

const createRuleId = async (overrides: Record<string, unknown> = {}) =>
  (await createRule(buildRule(overrides))).json<{ id: string }>().id;

describe("alert rules api", () => {
  it("should create a rule that notifies members of the organization", async () => {
    const created = await createRule(buildRule({ subscriberIds: [owner.userId, teammate.userId] }));
    const detail = await owner.request({
      url: `/api/v1/alert-rules/${created.json<{ id: string }>().id}`,
    });
    expect(created.statusCode).toBe(201);
    expect(
      detail
        .json<{ subscribers: { id: string }[] }>()
        .subscribers.map((user) => user.id)
        .toSorted(),
    ).toEqual([owner.userId, teammate.userId].toSorted());
  });

  it("should refuse to notify someone outside the organization", async () => {
    const response = await createRule(buildRule({ subscriberIds: [outsider.userId] }));
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "ALERT_RULE_SUBSCRIBER_INVALID" });
  });

  it("should refuse to link an integration of another organization", async () => {
    const response = await createRule(buildRule({ integrationIds: ["someone-elses"] }));
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "ALERT_RULE_INTEGRATION_INVALID" });
  });

  it("should refuse to watch a project of another organization", async () => {
    const response = await createRule(buildRule({ projectId: outsider.projectId }));
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "PROJECT_NOT_FOUND" });
  });

  it("should hide a rule from another organization", async () => {
    const created = await createRule(buildRule());
    const response = await outsider.request({
      url: `/api/v1/alert-rules/${created.json<{ id: string }>().id}`,
    });
    expect(response.statusCode).toBe(404);
  });

  it("should let a member subscribe to a rule", async () => {
    const created = await createRule(buildRule());
    const subscribed = await teammate.request({
      method: "PUT",
      url: `/api/v1/alert-rules/${created.json<{ id: string }>().id}/subscription`,
    });
    expect(subscribed.statusCode).toBe(200);
  });

  it("should queue a test notification for the owner", async () => {
    const created = await createRule(buildRule({ subscriberIds: [owner.userId] }));
    const response = await owner.request({
      method: "POST",
      url: `/api/v1/alert-rules/${created.json<{ id: string }>().id}/test`,
    });
    expect(response.statusCode).toBe(202);
  });

  it("should list the rules of a project", async () => {
    const id = await createRuleId();
    const response = await owner.request({
      url: "/api/v1/alert-rules",
      query: { projectId: owner.projectId },
    });
    const outsiderRules = await outsider.request({ url: "/api/v1/alert-rules" });
    expect(response.json<{ id: string }[]>().map((rule) => rule.id)).toContain(id);
    expect(outsiderRules.json()).toEqual([]);
  });

  it("should delete a rule", async () => {
    const id = await createRuleId();
    const removed = await owner.request({ method: "DELETE", url: `/api/v1/alert-rules/${id}` });
    const response = await owner.request({ url: `/api/v1/alert-rules/${id}` });
    expect(removed.json()).toEqual({ id });
    expect(response.json()).toMatchObject({ code: "ALERT_RULE_NOT_FOUND" });
  });

  it("should keep one subscription when a member subscribes twice", async () => {
    const id = await createRuleId();
    const url = `/api/v1/alert-rules/${id}/subscription`;
    await teammate.request({ method: "PUT", url });
    const second = await teammate.request({ method: "PUT", url });
    const detail = await teammate.request({ url: `/api/v1/alert-rules/${id}` });
    expect(second.json()).toEqual({ subscribed: true });
    expect(detail.json()).toMatchObject({ subscribed: true, subscriberCount: 1 });
  });

  it("should let a member unsubscribe from a rule", async () => {
    const id = await createRuleId({ subscriberIds: [teammate.userId] });
    const response = await teammate.request({
      method: "DELETE",
      url: `/api/v1/alert-rules/${id}/subscription`,
    });
    const detail = await teammate.request({ url: `/api/v1/alert-rules/${id}` });
    expect(response.json()).toEqual({ subscribed: false });
    expect(detail.json()).toMatchObject({ subscribed: false, subscriberCount: 0 });
  });

  it("should replace the links of a rule the owner updates", async () => {
    const [kept, replaced] = await Promise.all(
      [1, 2].map(() =>
        insertTestIntegration({
          database,
          organizationId: owner.organizationId,
          provider: "telegram",
        }),
      ),
    );
    const id = await createRuleId({ integrationIds: [replaced], subscriberIds: [owner.userId] });
    const updated = await owner.request({
      method: "PATCH",
      url: `/api/v1/alert-rules/${id}`,
      payload: { name: "Renamed", integrationIds: [kept], subscriberIds: [teammate.userId] },
    });
    const detail = await owner.request({ url: `/api/v1/alert-rules/${id}` });
    expect(updated.json()).toMatchObject({ name: "Renamed", integrationIds: [kept] });
    expect(detail.json()).toMatchObject({
      integrationIds: [kept],
      subscribers: [{ id: teammate.userId }],
    });
  });

  it.each([
    { method: "PATCH", path: "", payload: { name: "Hijacked" } },
    { method: "DELETE", path: "" },
    { method: "PUT", path: "/subscription" },
    { method: "DELETE", path: "/subscription" },
    { method: "POST", path: "/test" },
  ] as const)(
    "should answer 404 to $method $path on a rule of another organization",
    async ({ method, path, payload }) => {
      const id = await createRuleId();
      const response = await outsider.request({
        method,
        url: `/api/v1/alert-rules/${id}${path}`,
        ...(payload ? { payload } : {}),
      });
      const detail = await owner.request({ url: `/api/v1/alert-rules/${id}` });
      expect(response.json()).toMatchObject({ code: "ALERT_RULE_NOT_FOUND" });
      expect(detail.json()).toMatchObject({ name: "Checkout errors", subscriberCount: 0 });
    },
  );
});
