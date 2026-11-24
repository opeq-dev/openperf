import { afterAll, describe, expect, it } from "bun:test";

import type { AuditEvent } from "@openperf/server/audit";
import { errorGroup, webhookDelivery } from "@openperf/server/postgres";
import { createTestClickhouse, createTestDatabase } from "@openperf/server/testing";
import { eq } from "drizzle-orm";

import {
  createTestApp,
  createTestTenant,
  seedTestTelemetry,
  TEST_API_CLICKHOUSE_DATABASE,
  TEST_API_DATABASE_URL,
} from "../../testing";

const app = await createTestApp();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);
const clickhouse = createTestClickhouse(TEST_API_CLICKHOUSE_DATABASE);

afterAll(async () => {
  await app.close();
  await Promise.all([client.close(), clickhouse.close()]);
});

const owner = await createTestTenant(app);
const outsider = await createTestTenant(app);

const shipRelease = async (version: string) => {
  const response = await owner.request({
    method: "PUT",
    url: `/api/v1/releases/by-version/${version}/projects/${owner.projectId}`,
    payload: { ref: "abc123" },
  });

  return response.json<{ id: string; version: string }>();
};

const first = await shipRelease("1.0.0");
const second = await shipRelease("1.1.0");

describe("releases api", () => {
  it("should register a release for a project and link the previous one", async () => {
    const response = await owner.request({ url: `/api/v1/releases/${second.id}` });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      version: "1.1.0",
      previousRelease: { id: first.id, version: "1.0.0" },
      projects: [{ projectId: owner.projectId, ref: "abc123" }],
    });
  });

  it("should record a deploy and list it", async () => {
    const created = await owner.request({
      method: "POST",
      url: `/api/v1/releases/${second.id}/deploys`,
      payload: { environment: "production", name: "rollout" },
    });
    const listed = await owner.request({ url: `/api/v1/releases/${second.id}/deploys` });
    expect(created.statusCode).toBe(201);
    expect(listed.json()).toMatchObject([
      { releaseId: second.id, projectId: owner.projectId, environment: "production" },
    ]);
  });

  it("should refuse a deploy for a project outside the release", async () => {
    const response = await owner.request({
      method: "POST",
      url: `/api/v1/releases/${second.id}/deploys`,
      payload: { environment: "production", projectIds: [outsider.projectId] },
    });
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "DEPLOY_PROJECT_NOT_IN_RELEASE" });
  });

  it("should describe the health of a release", async () => {
    const response = await owner.request({ url: `/api/v1/releases/${second.id}/health` });
    const health = response.json<{
      projects: { projectId: string }[];
      total: { previous: unknown; status: string };
    }>();
    expect(response.statusCode).toBe(200);
    expect(health.total.status).toBe("pending");
    expect(health.projects.map((project) => project.projectId)).toEqual([owner.projectId]);
  });

  it("should list the releases of the organization only", async () => {
    const url = `/api/v1/releases?${new URLSearchParams({
      from: new Date(Date.now() - 60 * 60_000).toISOString(),
      to: new Date(Date.now() + 60_000).toISOString(),
    }).toString()}`;
    const own = await owner.request({ url });
    const foreign = await outsider.request({ url });
    expect(
      own
        .json<{ data: { id: string }[] }>()
        .data.map((release) => release.id)
        .toSorted(),
    ).toEqual([first.id, second.id].toSorted());
    expect(foreign.json<{ data: unknown[] }>().data).toEqual([]);
  });

  it.each([
    ["GET", ""],
    ["GET", "/deploys"],
    ["GET", "/health"],
    ["GET", "/issues"],
    ["POST", "/deploys"],
    ["DELETE", ""],
  ] as const)(
    "should hide a release from another organization on %s %s",
    async (method, suffix) => {
      const response = await outsider.request({
        method,
        url: `/api/v1/releases/${first.id}${suffix}`,
        ...(method === "POST" ? { payload: { environment: "prod" } } : {}),
      });
      expect(response.statusCode).toBe(404);
    },
  );

  it("should refuse to attach a release to a project of another organization", async () => {
    const response = await outsider.request({
      method: "PUT",
      url: `/api/v1/releases/by-version/9.9.9/projects/${owner.projectId}`,
      payload: {},
    });
    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({ code: "PROJECT_OUTSIDE_ORGANIZATION" });
  });

  it("should let the owner delete a release", async () => {
    const release = await shipRelease("2.0.0");
    const removed = await owner.request({
      method: "DELETE",
      url: `/api/v1/releases/${release.id}`,
    });
    const found = await owner.request({ url: `/api/v1/releases/${release.id}` });
    expect(removed.statusCode).toBe(200);
    expect(found.statusCode).toBe(404);
  });
});

const team = await createTestTenant(app);

const window = {
  from: new Date(Date.now() - 60 * 60_000).toISOString(),
  to: new Date(Date.now() + 60_000).toISOString(),
};

const createProject = async () =>
  (
    await team.request({
      method: "POST",
      url: "/api/v1/projects",
      payload: { name: "Checkout", type: "node" },
    })
  ).json<{ id: string }>().id;

interface PutReleaseParams {
  payload?: Record<string, unknown>;
  projectId: string;
  version: string;
}

const putRelease = ({ version, projectId, payload = {} }: PutReleaseParams) =>
  team.request({
    method: "PUT",
    url: `/api/v1/releases/by-version/${version}/projects/${projectId}`,
    payload,
  });

const shipTeamRelease = async (params: PutReleaseParams) =>
  (await putRelease(params)).json<{ id: string }>().id;

const listReleaseIds = async (query: Record<string, number | string | string[]>) => {
  const response = await team.request({ url: "/api/v1/releases", query: { ...window, ...query } });
  return response.json<{ data: { id: string }[]; total: number }>();
};

describe("release versions", () => {
  it("should refuse a project version that belongs to another release", async () => {
    const projectId = await createProject();
    await putRelease({ version: "conflict-1", projectId, payload: { version: "shared" } });
    const response = await putRelease({
      version: "conflict-2",
      projectId,
      payload: { version: "shared" },
    });
    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({ code: "RELEASE_VERSION_CONFLICT" });
  });

  it("should update a release that ships again without a second webhook", async () => {
    const projectId = await createProject();
    const { id: webhookId } = (
      await team.request({
        method: "POST",
        url: "/api/v1/webhooks",
        payload: { url: "https://hooks.example.com/again", events: ["release.created"] },
      })
    ).json<{ id: string }>();
    const releaseId = await shipTeamRelease({
      version: "again-1.0.0",
      projectId,
      payload: { ref: "abc123" },
    });
    await putRelease({ version: "again-1.0.0", projectId, payload: { ref: "def456" } });
    const events = await team.request({
      url: "/api/v1/audit-log/events",
      query: { action: "release.updated" },
    });
    expect(
      await database.select().from(webhookDelivery).where(eq(webhookDelivery.webhookId, webhookId)),
    ).toHaveLength(1);
    expect(events.json<{ data: AuditEvent[] }>().data).toMatchObject([
      { target: { id: releaseId }, details: { ref: "def456" } },
    ]);
  });

  it("should keep the ref of a project when the release ships again without one", async () => {
    const projectId = await createProject();
    const releaseId = await shipTeamRelease({
      version: "ref-1.0.0",
      projectId,
      payload: { ref: "abc123" },
    });
    await putRelease({ version: "ref-1.0.0", projectId });
    const response = await team.request({ url: `/api/v1/releases/${releaseId}` });
    expect(response.json()).toMatchObject({ projects: [{ projectId, ref: "abc123" }] });
  });

  it("should list the versions of the requested projects", async () => {
    const [shipped, other] = [await createProject(), await createProject()];
    await shipTeamRelease({ version: "versions-1.0.0", projectId: shipped });
    await shipTeamRelease({ version: "versions-2.0.0", projectId: other });
    const response = await team.request({
      url: "/api/v1/releases/versions",
      query: { projectIds: shipped },
    });
    expect(response.json()).toEqual(["versions-1.0.0"]);
  });

  it("should look up a release by the version of a project", async () => {
    const projectId = await createProject();
    const id = await shipTeamRelease({
      version: "lookup-1.0.0",
      projectId,
      payload: { version: "lookup-web" },
    });
    const found = await team.request({
      url: "/api/v1/releases/lookup",
      query: { projectId, version: "lookup-web" },
    });
    const missing = await team.request({
      url: "/api/v1/releases/lookup",
      query: { projectId, version: "lookup-1.0.0" },
    });
    expect(found.json()).toEqual({ id, version: "lookup-1.0.0" });
    expect(missing.statusCode).toBe(404);
    expect(missing.json()).toMatchObject({ code: "RELEASE_NOT_FOUND" });
  });
});

describe("release list", () => {
  it.each([
    { name: "version", filter: (projectId: string) => ({ version: `${projectId}-b` }) },
    { name: "project", filter: (projectId: string) => ({ projectIds: projectId }) },
  ])("should filter releases by $name", async ({ filter }) => {
    const projectId = await createProject();
    const id = await shipTeamRelease({ version: `${projectId}-b`, projectId });
    await shipTeamRelease({ version: `${projectId}-a`, projectId: await createProject() });
    expect(await listReleaseIds(filter(projectId))).toMatchObject({ data: [{ id }], total: 1 });
  });

  it("should match an underscore in the version filter literally", async () => {
    const projectId = await createProject();
    const id = await shipTeamRelease({ version: `${projectId}_1`, projectId });
    await shipTeamRelease({ version: `${projectId}x1`, projectId });
    expect(
      await listReleaseIds({ projectIds: projectId, version: `${projectId}_1` }),
    ).toMatchObject({ data: [{ id }], total: 1 });
  });

  it("should filter releases by the environment of their deploys", async () => {
    const projectId = await createProject();
    const deployed = await shipTeamRelease({ version: `${projectId}-deployed`, projectId });
    await shipTeamRelease({ version: `${projectId}-pending`, projectId });
    await team.request({
      method: "POST",
      url: `/api/v1/releases/${deployed}/deploys`,
      payload: { environment: projectId },
    });
    expect(await listReleaseIds({ environment: projectId })).toMatchObject({
      data: [{ id: deployed }],
      total: 1,
    });
  });

  it("should page releases while counting all of them", async () => {
    const projectId = await createProject();
    const ids = [
      await shipTeamRelease({ version: `${projectId}-1`, projectId }),
      await shipTeamRelease({ version: `${projectId}-2`, projectId }),
      await shipTeamRelease({ version: `${projectId}-3`, projectId }),
    ];
    expect(await listReleaseIds({ projectIds: projectId, limit: 1, offset: 1 })).toMatchObject({
      data: [{ id: ids[1] }],
      total: 3,
    });
  });
});

const telemetryProjectId = await createProject();
const telemetryReleaseId = await shipTeamRelease({
  version: "telemetry-1.0.0",
  projectId: telemetryProjectId,
  payload: {
    version: "telemetry-web",
  },
});
const telemetrySeeded = await seedTestTelemetry({
  clickhouse,
  database,
  projectId: telemetryProjectId,
  version: "telemetry-web",
});

describe("release telemetry", () => {
  const releaseId = telemetryReleaseId;
  const seeded = telemetrySeeded;

  it("should count the errors of a release in its series", async () => {
    const response = await team.request({
      url: `/api/v1/releases/${releaseId}/series`,
      query: window,
    });
    expect(
      response
        .json<{ buckets: { errors: number }[] }>()
        .buckets.reduce((total, bucket) => total + bucket.errors, 0),
    ).toBe(1);
  });

  it("should list the new issues of a release", async () => {
    const response = await team.request({ url: `/api/v1/releases/${releaseId}/issues` });
    expect(response.json()).toMatchObject({
      data: [{ id: seeded.groupId }],
      total: 1,
    });
  });

  it.each(["telemetry-1.0.0", "telemetry-web"])(
    "should filter errors by the release version %s",
    async (release) => {
      const response = await team.request({
        url: "/api/v1/errors",
        query: { ...window, release },
      });
      expect(response.json()).toMatchObject({ data: [{ fingerprint: seeded.fingerprint }] });
    },
  );

  it("should name the release an error was first and last seen in", async () => {
    const response = await team.request({ url: `/api/v1/errors/${seeded.groupId}/releases` });
    const seen = { id: releaseId, version: "telemetry-1.0.0", projectVersion: "telemetry-web" };
    expect(response.json()).toMatchObject({ first: seen, last: seen });
  });

  it("should name the earliest and the latest release an error was seen in", async () => {
    const projectId = await createProject();
    const error = {
      type: "RangeError",
      message: "Stock is negative",
      stack: "RangeError: Stock is negative\n    at reserve (/app/src/stock.ts:4:1)",
    };
    const earlierId = await shipTeamRelease({ version: `${projectId}-1`, projectId });
    const laterId = await shipTeamRelease({ version: `${projectId}-2`, projectId });
    const { groupId } = await seedTestTelemetry({
      at: new Date(Date.now() - 7_200_000),
      clickhouse,
      database,
      projectId,
      version: `${projectId}-1`,
      error,
    });
    await seedTestTelemetry({ clickhouse, database, projectId, version: `${projectId}-2`, error });
    const response = await team.request({ url: `/api/v1/errors/${groupId}/releases` });
    expect(response.json()).toMatchObject({ first: { id: earlierId }, last: { id: laterId } });
  });

  it("should name no release for an error with no events", async () => {
    const [group] = await database
      .insert(errorGroup)
      .values({
        projectId: telemetryProjectId,
        fingerprint: crypto.randomUUID(),
        type: "TypeError",
        message: "boom",
        level: "error",
        platform: "server",
        status: "unresolved",
        firstSeenAt: new Date(),
      })
      .returning({ id: errorGroup.id });
    const response = await team.request({ url: `/api/v1/errors/${group?.id ?? ""}/releases` });
    expect(response.json()).toEqual({ first: null, last: null });
  });
});
