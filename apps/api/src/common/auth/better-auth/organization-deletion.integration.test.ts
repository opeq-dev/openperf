import { Cache } from "@openperf/server/cache";
import { createProjectKeyResolver, resolveProjectKey } from "@openperf/server/ingest";
import { member, organization, project } from "@openperf/server/postgres";
import { createTestDatabase } from "@openperf/server/testing";
import { eq, inArray } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vite-plus/test";

import {
  buildTestImageUpload,
  createTestApp,
  createTestTenant,
  postTestAuth,
  TEST_API_DATABASE_URL,
} from "../../../testing";

const app = await createTestApp();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);

afterAll(async () => {
  await app.close();
  await client.close();
});

const deleteOrganization = (owner: Awaited<ReturnType<typeof createTestTenant>>) =>
  postTestAuth({
    app,
    cookie: owner.cookie,
    path: "/organization/delete",
    payload: { organizationId: owner.organizationId },
  });

const listCleanupJobs = async (projectIds: string[]) =>
  (
    await client<{ projectId: string }[]>`
      SELECT data->>'projectId' AS "projectId" FROM pgboss.job
      WHERE name = 'project-cleanup' AND data->>'projectId' IN ${client(projectIds)}
    `
  ).map((job) => job.projectId);

describe("organization deletion", () => {
  it("should delete the projects of a deleted organization and queue the cleanup of their telemetry", async () => {
    const owner = await createTestTenant(app);
    const outsider = await createTestTenant(app);
    const second = await owner.request({
      method: "POST",
      url: "/api/v1/projects",
      payload: { name: "Checkout", type: "js" },
    });
    const projectIds = [owner.projectId, second.json<{ id: string }>().id];

    expect((await deleteOrganization(owner)).statusCode).toBe(200);
    expect(
      await database
        .select({ id: project.id })
        .from(project)
        .where(inArray(project.id, [...projectIds, outsider.projectId])),
    ).toEqual([{ id: outsider.projectId }]);
    expect((await listCleanupJobs([...projectIds, outsider.projectId])).toSorted()).toEqual(
      projectIds.toSorted(),
    );
  });

  it("should delete the organization with its members", async () => {
    const owner = await createTestTenant(app);

    expect((await deleteOrganization(owner)).statusCode).toBe(200);
    expect(
      await database
        .select({ id: organization.id })
        .from(organization)
        .where(eq(organization.id, owner.organizationId)),
    ).toEqual([]);
    expect(
      await database
        .select({ id: member.id })
        .from(member)
        .where(eq(member.organizationId, owner.organizationId)),
    ).toEqual([]);
  });

  it("should stop resolving the DSN of a deleted organization's project", async () => {
    const owner = await createTestTenant(app);
    const [row] = await database
      .select({ dsn: project.dsn })
      .from(project)
      .where(eq(project.id, owner.projectId));
    const resolveKey = createProjectKeyResolver({
      cache: app.get(Cache),
      lookup: (dsn) => resolveProjectKey(database, dsn),
      ttlMs: 60_000,
      missingTtlMs: 60_000,
    });
    expect(await resolveKey(row?.dsn ?? "")).toMatchObject({ projectId: owner.projectId });

    await deleteOrganization(owner);

    expect(await resolveKey(row?.dsn ?? "")).toBeNull();
  });

  it("should delete the logo of a deleted organization", async () => {
    const owner = await createTestTenant(app);
    const logo = await owner.request({
      method: "PUT",
      url: "/api/v1/organizations/logo",
      ...(await buildTestImageUpload()),
    });
    const url = new URL(logo.json<{ logo: string }>().logo).pathname;
    expect((await app.inject({ url })).statusCode).toBe(200);

    await deleteOrganization(owner);

    expect((await app.inject({ url })).json()).toMatchObject({ code: "IMAGE_NOT_FOUND" });
  });

  it("should queue the purge of a deleted organization's audit log", async () => {
    const owner = await createTestTenant(app);

    await deleteOrganization(owner);

    expect(
      await client`
        SELECT 1 FROM pgboss.job
        WHERE name = 'audit-organization-purge' AND data->>'organizationId' = ${owner.organizationId}
      `,
    ).toHaveLength(1);
  });
});
