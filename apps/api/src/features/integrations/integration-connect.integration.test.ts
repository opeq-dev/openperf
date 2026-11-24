import { afterAll, afterEach, describe, expect, it, vi } from "bun:test";

import { hashApiToken } from "@openperf/server/access";
import type { AuditEvent } from "@openperf/server/audit";
import { integrationQueues, type SealedChannel } from "@openperf/server/integrations";
import { integration, integrationConnection, member } from "@openperf/server/postgres";
import { createTestDatabase } from "@openperf/server/testing";
import { and, eq } from "drizzle-orm";

import { JobQueueService } from "../../common/jobs";
import {
  addTestMember,
  bindTestRequest,
  createTestApp,
  createTestTenant,
  getTestIntegrations,
  insertTestIntegrationConnection,
  signUpTestUser,
  TEST_API_DATABASE_URL,
} from "../../testing";
import { CONNECTION_TTL_MS } from "./libs";

const app = await createTestApp();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);
const integrations = getTestIntegrations(app);

afterEach(() => {
  vi.restoreAllMocks();
});

afterAll(async () => {
  await app.close();
  await client.close();
});

const owner = await createTestTenant(app);
const admin = await addTestMember({ app, owner, role: "admin" });
const teammate = await addTestMember({ app, owner, role: "member" });

const stubCallback = (
  complete: () => Promise<{ error: "installation_forbidden" } | SealedChannel>,
) =>
  vi.spyOn(integrations, "connect").mockReturnValue({
    kind: "oauth",
    start: (params) => `https://provider.test/authorize?state=${params.state}`,
    callback: (params) => ({ state: params.query.state ?? "", complete }),
    revoke: null,
  });

const buildChannel = (): SealedChannel => ({
  externalId: crypto.randomUUID(),
  name: "Acme",
  workspace: "acme",
  credentials: "sealed",
});

const issueToken = (userId: string, expiresAt?: Date) =>
  insertTestIntegrationConnection({
    database,
    organizationId: owner.organizationId,
    userId,
    provider: "linear",
    ...(expiresAt ? { expiresAt } : {}),
  });

interface CallBackParams {
  provider?: "github" | "linear" | "telegram";
  request?: typeof owner.request;
  token: string;
}

const setAdminRole = (role: "admin" | "member") =>
  database
    .update(member)
    .set({ role })
    .where(and(eq(member.organizationId, owner.organizationId), eq(member.userId, admin.userId)));

const callBack = async ({
  provider = "linear",
  request = owner.request,
  token,
}: CallBackParams) => {
  const response = await request({
    url: `/api/v1/integrations/${provider}/callback?state=${token}`,
  });

  return { response, location: new URL(response.headers.location ?? "", "http://invalid") };
};

describe("integration connect callback", () => {
  it.each([
    { label: "issued to another user", issuedTo: admin.userId, expiresAt: undefined },
    { label: "expired", issuedTo: owner.userId, expiresAt: new Date(Date.now() - 1000) },
  ])("should redirect with an expired error when the state is $label", async (row) => {
    const complete = vi.fn<() => Promise<SealedChannel>>(() => Promise.resolve(buildChannel()));
    stubCallback(complete);
    const { response, location } = await callBack({
      token: await issueToken(row.issuedTo, row.expiresAt),
    });
    expect(response.statusCode).toBe(302);
    expect(location.pathname).toMatch(/\/settings\/organization\/integrations\/linear$/u);
    expect(location.searchParams.get("error")).toBe("expired");
    expect(complete).not.toHaveBeenCalled();
  });

  it("should redirect with a forbidden error when the user lost write access", async () => {
    const complete = vi.fn<() => Promise<SealedChannel>>(() => Promise.resolve(buildChannel()));
    stubCallback(complete);
    const token = await issueToken(admin.userId);
    await setAdminRole("member");
    const { location } = await callBack({ request: admin.request, token });
    await setAdminRole("admin");
    expect(location.searchParams.get("error")).toBe("forbidden");
    expect(complete).not.toHaveBeenCalled();
  });

  it("should redirect with an exchange error when the provider exchange fails", async () => {
    stubCallback(() => Promise.reject(new Error("provider down")));
    const { location } = await callBack({ token: await issueToken(owner.userId) });
    expect(location.searchParams.get("error")).toBe("exchange_failed");
  });

  it("should redirect with the provider's error when it refuses the connection", async () => {
    stubCallback(() => Promise.resolve({ error: "installation_forbidden" }));
    const { location } = await callBack({ token: await issueToken(owner.userId) });
    expect(location.searchParams.get("error")).toBe("installation_forbidden");
  });

  it("should redirect with the error the provider sends back to the callback", async () => {
    const response = await owner.request({
      url: "/api/v1/integrations/github/callback?setup_action=request",
    });
    const location = new URL(response.headers.location ?? "", "http://invalid");
    expect(location.pathname).toMatch(/\/settings\/organization\/integrations\/github$/u);
    expect(location.searchParams.get("error")).toBe("install_requested");
  });

  it("should accept a connection token only once", async () => {
    stubCallback(() => Promise.resolve(buildChannel()));
    vi.spyOn(app.get(JobQueueService), "send").mockResolvedValue(null);
    const token = await issueToken(owner.userId);
    expect((await callBack({ token })).location.searchParams.has("connected")).toBe(true);
    expect((await callBack({ token })).location.searchParams.get("error")).toBe("expired");
  });

  it("should refuse a callback for a provider that connects without one", async () => {
    const { response } = await callBack({ provider: "telegram", token: "unused" });
    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "INTEGRATION_CALLBACK_UNSUPPORTED" });
  });

  it("should redirect to the dashboard root when the user has no organization", async () => {
    stubCallback(() => Promise.resolve(buildChannel()));
    const stranger = await signUpTestUser(app);
    const { location } = await callBack({
      request: bindTestRequest({ app, headers: { cookie: stranger.cookie } }),
      token: "unknown-state",
    });
    expect(location.pathname).toBe("/");
    expect(location.search).toBe("");
  });

  it.each([
    { provider: "linear", queued: false },
    { provider: "github", queued: true },
  ] as const)(
    "should save a $provider integration and queue a repository sync only for code providers",
    async (row) => {
      const channel = buildChannel();
      stubCallback(() => Promise.resolve(channel));
      const send = vi.spyOn(app.get(JobQueueService), "send").mockResolvedValue(null);
      const token = await insertTestIntegrationConnection({
        database,
        organizationId: owner.organizationId,
        userId: owner.userId,
        provider: row.provider,
      });
      const { location } = await callBack({ provider: row.provider, token });
      const id = location.searchParams.get("connected");
      const [saved] = await database
        .select()
        .from(integration)
        .where(eq(integration.id, id ?? ""));
      expect(saved).toMatchObject({
        organizationId: owner.organizationId,
        provider: row.provider,
        externalId: channel.externalId,
        connectedBy: owner.userId,
      });
      const events = (
        await owner.request({ url: "/api/v1/audit-log/events?action=integration.connected" })
      ).json<{ data: AuditEvent[] }>().data;
      expect(events.map((event) => event.target?.id)).toContain(id ?? "");
      expect(send.mock.calls).toEqual(
        row.queued
          ? [
              [
                {
                  name: integrationQueues.repositorySync,
                  data: { integrationId: id ?? "", organizationId: owner.organizationId },
                  options: { singletonKey: id ?? "" },
                },
              ],
            ]
          : [],
      );
    },
  );
});

describe("integration connect", () => {
  it("should refuse to start a connection for a member", async () => {
    const response = await teammate.request({
      method: "POST",
      url: "/api/v1/integrations/telegram/connect",
    });
    expect(response.statusCode).toBe(403);
  });

  it("should refuse to start a connection for a provider that is not configured", async () => {
    vi.spyOn(integrations, "connect").mockReturnValue(null);
    const response = await owner.request({
      method: "POST",
      url: "/api/v1/integrations/telegram/connect",
    });
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "INTEGRATION_NOT_CONFIGURED" });
  });

  it("should store only the hash of the connection token with an expiry", async () => {
    const response = await owner.request({
      method: "POST",
      url: "/api/v1/integrations/telegram/connect",
    });
    const body = response.json<{ expiresAt: string; url: string }>();
    const token = new URL(body.url).searchParams.get("startgroup") ?? "";
    const rows = await database
      .select()
      .from(integrationConnection)
      .where(eq(integrationConnection.organizationId, owner.organizationId));
    const stored = rows.find((row) => row.tokenHash === hashApiToken(token));
    expect(rows.some((row) => row.tokenHash === token)).toBe(false);
    expect(stored).toMatchObject({ userId: owner.userId, provider: "telegram" });
    expect(stored?.expiresAt.toISOString()).toBe(body.expiresAt);
    expect((stored?.expiresAt.getTime() ?? 0) - Date.now()).toBeGreaterThan(
      CONNECTION_TTL_MS - 60_000,
    );
  });
});
