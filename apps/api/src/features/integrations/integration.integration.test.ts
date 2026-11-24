import { afterAll, afterEach, describe, expect, it, vi } from "bun:test";

import type { AuditEvent } from "@openperf/server/audit";
import {
  type CodeRuntime,
  IntegrationError,
  type IssuesRuntime,
} from "@openperf/server/integrations";
import { integration, repository } from "@openperf/server/postgres";
import { createTestDatabase } from "@openperf/server/testing";
import { eq } from "drizzle-orm";

import { ENVIRONMENT, type Environment } from "../../config";
import {
  bindTestRequest,
  createTestApp,
  createTestTenant,
  getTestIntegrations,
  insertTestIntegration,
  TEST_API_DATABASE_URL,
} from "../../testing";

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
const outsider = await createTestTenant(app);

const connect = (provider: "github" | "linear" | "slack" | "telegram" = "telegram") =>
  insertTestIntegration({ database, organizationId: owner.organizationId, provider });

const findIntegration = async (id: string) =>
  (await database.select().from(integration).where(eq(integration.id, id)))[0];

const listIds = async (tenant: typeof owner) =>
  (await tenant.request({ url: "/api/v1/integrations" }))
    .json<{ id: string }[]>()
    .map((item) => item.id);

const receive = (provider: string, headers: Record<string, string>) =>
  bindTestRequest({ app, headers })({
    method: "POST",
    url: `/api/v1/integrations/${provider}/webhook`,
    payload: {},
  });

describe("integrations api", () => {
  it("should list integrations of the organization only", async () => {
    const id = await connect();
    expect(await listIds(owner)).toContain(id);
    expect(await listIds(outsider)).not.toContain(id);
  });

  it("should keep credentials out of the integration list", async () => {
    await connect();
    const response = await owner.request({ url: "/api/v1/integrations" });
    expect(response.json<object[]>().some((item) => "credentials" in item)).toBe(false);
  });

  it("should list the default issue team, or null when none is set", async () => {
    const withTeam = await connect();
    const withoutTeam = await connect();
    await database
      .update(integration)
      .set({ settings: { defaultTeamId: "team-1" } })
      .where(eq(integration.id, withTeam));
    const listed = (await owner.request({ url: "/api/v1/integrations" })).json<
      { id: string; settings: { defaultTeamId: null | string } }[]
    >();
    expect(listed.find((item) => item.id === withTeam)?.settings).toEqual({
      defaultTeamId: "team-1",
    });
    expect(listed.find((item) => item.id === withoutTeam)?.settings).toEqual({
      defaultTeamId: null,
    });
  });

  it("should count the alert rules that notify each integration", async () => {
    const [used, unused] = [await connect(), await connect()];
    await Promise.all(
      ["First", "Second"].map((name) =>
        owner.request({
          method: "POST",
          url: "/api/v1/alert-rules",
          payload: { projectId: owner.projectId, name, kind: "new_issue", integrationIds: [used] },
        }),
      ),
    );
    const listed = (await owner.request({ url: "/api/v1/integrations" })).json<
      { id: string; ruleCount: number }[]
    >();
    expect(listed.find((item) => item.id === used)?.ruleCount).toBe(2);
    expect(listed.find((item) => item.id === unused)?.ruleCount).toBe(0);
  });

  it("should list the providers this instance offers", async () => {
    const response = await owner.request({ url: "/api/v1/integrations/providers" });
    expect(response.json()).toContainEqual({
      provider: "linear",
      connect: "oauth",
      capabilities: ["issues"],
    });
  });

  it("should list the teams with refreshed credentials and keep them", async () => {
    const listTeams = vi.fn<IssuesRuntime["listTeams"]>(() =>
      Promise.resolve([{ id: "team-1", key: "ENG", name: "Engineering" }]),
    );
    vi.spyOn(integrations, "issues").mockReturnValue({
      provider: "linear",
      createIssue: vi.fn<IssuesRuntime["createIssue"]>(),
      listTeams,
      refreshCredentials: () => Promise.resolve("refreshed"),
    });
    const id = await connect("linear");
    const response = await owner.request({ url: `/api/v1/integrations/${id}/teams` });
    expect(response.json()).toEqual([{ id: "team-1", key: "ENG", name: "Engineering" }]);
    expect(listTeams).toHaveBeenCalledWith("refreshed");
    expect((await findIntegration(id))?.credentials).toBe("refreshed");
  });

  it("should let only the owning organization disconnect an integration", async () => {
    const id = await connect();
    const url = `/api/v1/integrations/${id}`;
    expect((await outsider.request({ method: "DELETE", url })).statusCode).toBe(404);
    expect((await owner.request({ method: "DELETE", url })).statusCode).toBe(200);
    expect(await listIds(owner)).not.toContain(id);
  });

  it.each([
    { method: "GET", path: "teams", provider: "linear" },
    { method: "GET", path: "repositories", provider: "github" },
    { method: "POST", path: "repositories/sync", provider: "github" },
    { method: "PATCH", path: "settings", provider: "linear", payload: { defaultTeamId: "team-1" } },
    { method: "POST", path: "test", provider: "telegram" },
  ] as const)(
    "should hide a $provider integration from another organization on $method $path",
    async (row) => {
      const response = await outsider.request({
        method: row.method,
        url: `/api/v1/integrations/${await connect(row.provider)}/${row.path}`,
        ...("payload" in row ? { payload: row.payload } : {}),
      });
      expect(response.statusCode).toBe(404);
      expect(response.json()).toMatchObject({ code: "INTEGRATION_NOT_FOUND" });
    },
  );

  it("should disconnect an integration even when revoking its token fails", async () => {
    const revoke = vi.fn<(credentials: string) => Promise<void>>(() =>
      Promise.reject(new Error("revoke failed")),
    );
    vi.spyOn(integrations, "connect").mockReturnValue({
      kind: "oauth",
      start: () => "https://provider.test",
      callback: null,
      revoke,
    });
    const id = await connect("slack");
    const response = await owner.request({ method: "DELETE", url: `/api/v1/integrations/${id}` });
    expect(response.statusCode).toBe(200);
    expect(revoke).toHaveBeenCalledWith("unused");
    expect(await findIntegration(id)).toBeUndefined();
  });

  it("should set and clear the default issue team with an audit event", async () => {
    const id = await connect("linear");
    const update = async (defaultTeamId: null | string) =>
      (
        await owner.request({
          method: "PATCH",
          url: `/api/v1/integrations/${id}/settings`,
          payload: { defaultTeamId },
        })
      ).json();
    expect(await update("team-1")).toEqual({ defaultTeamId: "team-1" });
    expect((await findIntegration(id))?.settings).toEqual({ defaultTeamId: "team-1" });
    expect(await update(null)).toEqual({ defaultTeamId: null });
    expect((await findIntegration(id))?.settings).toEqual({});
    const events = (
      await owner.request({ url: "/api/v1/audit-log/events?action=integration.updated" })
    )
      .json<{ data: AuditEvent[] }>()
      .data.filter((event) => event.target?.id === id);
    expect(events.map((event) => event.details)).toEqual([
      { before: { defaultTeamId: "team-1" }, after: { defaultTeamId: null } },
      { before: { defaultTeamId: null }, after: { defaultTeamId: "team-1" } },
    ]);
  });
});

const buildCode = (listRepositories: CodeRuntime["listRepositories"]): CodeRuntime => ({
  blameFile: vi.fn<CodeRuntime["blameFile"]>(),
  buildFileUrl: vi.fn<CodeRuntime["buildFileUrl"]>(),
  compareCommits: vi.fn<CodeRuntime["compareCommits"]>(),
  listRepositories,
  provider: "github",
});

const requestRepositories = (id: string, method: "GET" | "POST") =>
  owner.request({
    method,
    url: `/api/v1/integrations/${id}/repositories${method === "POST" ? "/sync" : ""}`,
  });

describe("integration repositories", () => {
  it("should list the active repositories of an integration by name", async () => {
    const id = await connect("github");
    await database.insert(repository).values(
      (
        [
          ["web", "active"],
          ["api", "active"],
          ["legacy", "removed"],
        ] as const
      ).map(([name, status]) => ({
        name,
        status,
        organizationId: owner.organizationId,
        integrationId: id,
        provider: "github" as const,
        externalId: name,
        url: `https://github.test/acme/${name}`,
        defaultBranch: "main",
      })),
    );

    const response = await requestRepositories(id, "GET");

    expect(response.json<{ name: string }[]>().map((item) => item.name)).toEqual(["api", "web"]);
  });

  it("should sync the repositories from the provider and list them", async () => {
    vi.spyOn(integrations, "code").mockReturnValue(
      buildCode(() =>
        Promise.resolve([
          {
            externalId: "1",
            name: "acme/shop",
            url: "https://github.test/acme/shop",
            defaultBranch: "main",
          },
        ]),
      ),
    );
    const id = await connect("github");

    const response = await requestRepositories(id, "POST");

    expect(response.json()).toEqual([
      expect.objectContaining({ integrationId: id, name: "acme/shop", defaultBranch: "main" }),
    ]);
  });

  it("should answer the provider's refusal when a sync is rejected", async () => {
    vi.spyOn(integrations, "code").mockReturnValue(
      buildCode(() => Promise.reject(new IntegrationError("permanent", "token revoked"))),
    );
    const id = await connect("github");

    const response = await requestRepositories(id, "POST");

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "INTEGRATION_CREDENTIALS_REJECTED" });
  });

  it.each([{ method: "GET" as const }, { method: "POST" as const }])(
    "should refuse $method repositories when the provider is not configured",
    async ({ method }) => {
      vi.spyOn(integrations, "code").mockReturnValue(null);
      const id = await connect("github");

      const response = await requestRepositories(id, method);

      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({ code: "INTEGRATION_NOT_CONFIGURED" });
    },
  );
});

const sendTest = (id: string) =>
  owner.request({ method: "POST", url: `/api/v1/integrations/${id}/test` });

describe("integration test messages", () => {
  it("should record a delivered test message", async () => {
    const send = vi.fn<(params: { credentials: string }) => Promise<void>>(() => Promise.resolve());
    vi.spyOn(integrations, "alerts").mockReturnValue({ send });
    const id = await connect("slack");
    expect((await sendTest(id)).json()).toEqual({ delivered: true, error: null });
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ credentials: "unused" }));
    expect(await findIntegration(id)).toMatchObject({ status: "active", lastError: null });
    expect((await findIntegration(id))?.lastDeliveredAt).toBeInstanceOf(Date);
  });

  it("should record a failed test message", async () => {
    vi.spyOn(integrations, "alerts").mockReturnValue({
      send: () => Promise.reject(new IntegrationError("permanent", "channel is gone")),
    });
    const id = await connect("slack");
    expect((await sendTest(id)).json()).toEqual({ delivered: false, error: "channel is gone" });
    expect(await findIntegration(id)).toMatchObject({
      status: "error",
      lastError: "channel is gone",
      lastDeliveredAt: null,
    });
  });

  it("should refuse a test message for a provider without alerts", async () => {
    const response = await sendTest(await connect("linear"));
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "INTEGRATION_ALERTS_UNSUPPORTED" });
  });
});

describe("integration webhooks", () => {
  it("should accept a telegram update signed with the webhook secret", async () => {
    const response = await receive("telegram", {
      "x-telegram-bot-api-secret-token":
        app.get<Environment>(ENVIRONMENT).TELEGRAM_WEBHOOK_SECRET ?? "",
    });
    expect(response.statusCode).toBe(200);
  });

  it.each([{}, { "x-telegram-bot-api-secret-token": "forged" }])(
    "should reject a telegram update without the right secret %o",
    async (headers) => {
      const response = await receive("telegram", headers);
      expect(response.statusCode).toBe(401);
      expect(response.json()).toMatchObject({ code: "INTEGRATION_WEBHOOK_SECRET_INVALID" });
    },
  );

  it("should refuse webhooks for a provider that does not take them", async () => {
    const response = await receive("slack", {});
    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "INTEGRATION_WEBHOOK_UNSUPPORTED" });
  });
});
