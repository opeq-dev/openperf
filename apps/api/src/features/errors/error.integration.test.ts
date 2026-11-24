import { afterAll, afterEach, describe, expect, it, vi } from "bun:test";

import type { IssuesRuntime } from "@openperf/server/integrations";
import { errorGroupIssue } from "@openperf/server/postgres";
import { createTestClickhouse, createTestDatabase } from "@openperf/server/testing";
import { eq } from "drizzle-orm";
import { z } from "zod";

import {
  createTestApp,
  createTestTenants,
  getTestIntegrations,
  insertTestIntegration,
  seedTestTelemetry,
  TEST_API_CLICKHOUSE_DATABASE,
  TEST_API_DATABASE_URL,
} from "../../testing";

const app = await createTestApp();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);
const clickhouse = createTestClickhouse(TEST_API_CLICKHOUSE_DATABASE);
const integrations = getTestIntegrations(app);

afterEach(() => {
  vi.restoreAllMocks();
});

afterAll(async () => {
  await app.close();
  await Promise.all([client.close(), clickhouse.close()]);
});

const { owner, outsider, teammate } = await createTestTenants({ app, role: "member" });
const seeded = await seedTestTelemetry({ clickhouse, database, projectId: owner.projectId });
const linearId = await insertTestIntegration({
  database,
  organizationId: owner.organizationId,
  provider: "linear",
});

const window = {
  from: new Date(Date.now() - 60 * 60_000).toISOString(),
  to: new Date(Date.now() + 60_000).toISOString(),
};

const seedGroup = async () => {
  const project = await owner.request({
    method: "POST",
    url: "/api/v1/projects",
    payload: { name: `Checkout ${crypto.randomUUID().slice(0, 8)}`, type: "js" },
  });
  const projectId = z.object({ id: z.string() }).parse(project.json()).id;

  return (await seedTestTelemetry({ clickhouse, database, projectId })).groupId;
};

const stubIssues = () => {
  const createIssue = vi.fn<IssuesRuntime["createIssue"]>((params) =>
    Promise.resolve({
      id: crypto.randomUUID(),
      identifier: "ENG-1",
      title: params.title,
      url: "https://linear.test/ENG-1",
    }),
  );

  vi.spyOn(integrations, "issues").mockReturnValue({
    provider: "linear",
    createIssue,
    listTeams: () => Promise.resolve([]),
    refreshCredentials: () => Promise.resolve(null),
  });

  return createIssue;
};

interface IssueRequestParams {
  groupId: string;
  integrationId?: string;
  request?: typeof owner.request;
}

const createIssue = ({
  groupId,
  integrationId = linearId,
  request = owner.request,
}: IssueRequestParams) =>
  request({
    method: "POST",
    url: `/api/v1/errors/${groupId}/issue`,
    payload: { integrationId, teamId: "team-1", title: "Cart crash", description: "" },
  });

const removeIssue = ({ groupId, request = owner.request }: IssueRequestParams) =>
  request({ method: "DELETE", url: `/api/v1/errors/${groupId}/issue` });

describe("error issues", () => {
  it.each([
    { method: "POST", act: createIssue },
    { method: "DELETE", act: removeIssue },
  ])("should hide an error group from another organization on $method", async (row) => {
    const create = stubIssues();
    expect((await row.act({ groupId: seeded.groupId, request: outsider.request })).statusCode).toBe(
      404,
    );
    expect(create).not.toHaveBeenCalled();
  });

  it.each([
    { method: "POST", act: createIssue },
    { method: "DELETE", act: removeIssue },
  ])("should refuse a member on $method", async (row) => {
    const create = stubIssues();
    const response = await row.act({ groupId: seeded.groupId, request: teammate.request });
    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({ code: "ORGANIZATION_WRITE_ACCESS_DENIED" });
    expect(create).not.toHaveBeenCalled();
  });

  it("should create and remove an issue", async () => {
    const create = stubIssues();
    const groupId = await seedGroup();
    const created = await createIssue({ groupId });
    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({
      provider: "linear",
      identifier: "ENG-1",
      title: "Cart crash",
    });
    expect(
      await database
        .select()
        .from(errorGroupIssue)
        .where(eq(errorGroupIssue.errorGroupId, groupId)),
    ).toMatchObject([{ integrationId: linearId, createdBy: owner.userId }]);
    expect(create.mock.calls[0]?.[0]).toMatchObject({ teamId: "team-1", credentials: "unused" });
    expect(create.mock.calls[0]?.[0].url).toContain(`/errors/${groupId}?projectIds=`);
    expect((await removeIssue({ groupId })).statusCode).toBe(200);
    expect(
      await database
        .select()
        .from(errorGroupIssue)
        .where(eq(errorGroupIssue.errorGroupId, groupId)),
    ).toEqual([]);
  });

  it("should refuse a second issue for the same error", async () => {
    const create = stubIssues();
    const groupId = await seedGroup();
    await createIssue({ groupId });
    const response = await createIssue({ groupId });
    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({ code: "ERROR_ISSUE_EXISTS" });
    expect(create).toHaveBeenCalledTimes(1);
  });

  it("should refuse an issue that another request linked meanwhile", async () => {
    const groupId = await seedGroup();
    stubIssues().mockImplementation(async (params) => {
      await database.insert(errorGroupIssue).values({
        errorGroupId: groupId,
        integrationId: linearId,
        provider: "linear",
        externalId: crypto.randomUUID(),
        identifier: "ENG-2",
        title: "Linked meanwhile",
        url: "https://linear.test/ENG-2",
        createdBy: owner.userId,
      });
      return { id: crypto.randomUUID(), identifier: "ENG-1", title: params.title, url: "" };
    });
    const response = await createIssue({ groupId });
    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({ code: "ERROR_ISSUE_EXISTS" });
    expect(
      await database
        .select({ identifier: errorGroupIssue.identifier })
        .from(errorGroupIssue)
        .where(eq(errorGroupIssue.errorGroupId, groupId)),
    ).toEqual([{ identifier: "ENG-2" }]);
  });

  it("should report a missing issue on removal", async () => {
    const response = await removeIssue({ groupId: await seedGroup() });
    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "ERROR_ISSUE_NOT_FOUND" });
  });

  it("should refuse an issue through a provider that does not create issues", async () => {
    const response = await createIssue({
      groupId: await seedGroup(),
      integrationId: await insertTestIntegration({
        database,
        organizationId: owner.organizationId,
        provider: "telegram",
      }),
    });
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "INTEGRATION_ISSUES_UNSUPPORTED" });
  });

  it("should refuse an issue through an integration of another organization", async () => {
    const create = stubIssues();
    const response = await createIssue({
      groupId: await seedGroup(),
      integrationId: await insertTestIntegration({
        database,
        organizationId: outsider.organizationId,
        provider: "linear",
      }),
    });
    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "INTEGRATION_NOT_FOUND" });
    expect(create).not.toHaveBeenCalled();
  });
});

describe("error group reads", () => {
  it.each([
    { path: "occurrence", expected: { total: 1, position: 1 } },
    { path: "stats", expected: { events: 1 } },
    { path: "suspect-commit", expected: { suspect: null } },
  ])("should read the $path of an error group", async (row) => {
    const response = await owner.request({
      url: `/api/v1/errors/${seeded.groupId}/${row.path}?${new URLSearchParams(window).toString()}`,
    });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject(row.expected);
  });

  it("should count the events of an error group over time", async () => {
    const response = await owner.request({
      url: `/api/v1/errors/${seeded.groupId}/series?${new URLSearchParams(window).toString()}`,
    });
    expect(response.statusCode).toBe(200);
    expect(
      response
        .json<{ buckets: { count: number }[] }>()
        .buckets.reduce((total, bucket) => total + bucket.count, 0),
    ).toBe(1);
  });

  it("should count error events across the selected projects", async () => {
    const response = await owner.request({
      url: `/api/v1/errors/series?${new URLSearchParams({ ...window, projectIds: owner.projectId }).toString()}`,
    });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ total: 1 });
  });
});
