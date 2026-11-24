import { afterAll, describe, expect, it } from "bun:test";

import { project, release, releaseProject } from "@openperf/server/postgres";
import { createTestDatabase, insertTestProject } from "@openperf/server/testing";
import { asc, eq } from "drizzle-orm";

import { clearProjectReleases } from "./clear-project-releases";
import { TEST_SEEDER_DATABASE_URL } from "./testing";

const { client, database } = createTestDatabase(TEST_SEEDER_DATABASE_URL);

afterAll(async () => {
  await client.close();
});

const insertSiblingProject = async (organizationId: string) => {
  const id = crypto.randomUUID();

  await database
    .insert(project)
    .values({ id, organizationId, name: id, slug: id, type: "node", color: "green", dsn: id });

  return id;
};

interface InsertReleaseParams {
  organizationId: string;
  projectIds: string[];
  version: string;
}

const insertRelease = async ({ organizationId, projectIds, version }: InsertReleaseParams) => {
  const [created] = await database
    .insert(release)
    .values({ organizationId, version })
    .returning({ id: release.id });

  if (!created) {
    throw new Error(`Release ${version} was not created`);
  }

  await database
    .insert(releaseProject)
    .values(projectIds.map((projectId) => ({ releaseId: created.id, projectId, version })));
};

const readReleases = async (organizationId: string) => {
  return database
    .select({ projectId: releaseProject.projectId, version: release.version })
    .from(release)
    .leftJoin(releaseProject, eq(releaseProject.releaseId, release.id))
    .where(eq(release.organizationId, organizationId))
    .orderBy(asc(release.version));
};

describe("clearProjectReleases", () => {
  it("should delete the releases only the project shipped and unlink it from shared ones", async () => {
    const organizationId = await insertTestProject(database);
    const siblingId = await insertSiblingProject(organizationId);
    await insertRelease({ organizationId, projectIds: [organizationId], version: "1.0.0" });
    await insertRelease({
      organizationId,
      projectIds: [organizationId, siblingId],
      version: "2.0.0",
    });

    await clearProjectReleases({ database, projectId: organizationId });

    expect(await readReleases(organizationId)).toEqual([
      { projectId: siblingId, version: "2.0.0" },
    ]);
  });

  it("should leave the releases of other projects alone when the project has none", async () => {
    const organizationId = await insertTestProject(database);
    const siblingId = await insertSiblingProject(organizationId);
    await insertRelease({ organizationId, projectIds: [siblingId], version: "3.0.0" });

    await clearProjectReleases({ database, projectId: organizationId });

    expect(await readReleases(organizationId)).toEqual([
      { projectId: siblingId, version: "3.0.0" },
    ]);
  });
});
