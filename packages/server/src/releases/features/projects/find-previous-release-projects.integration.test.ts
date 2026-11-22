import { afterAll, describe, expect, it } from "vite-plus/test";

import { release, releaseProject } from "../../../platform/postgres";
import { createTestDatabase, insertTestProject } from "../../../testing";
import { findPreviousReleaseProjects } from "./find-previous-release-projects";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

interface ShipParams {
  createdAt: string;
  id?: string;
  projectId: string;
  version: string;
}

const ship = async ({ projectId, version, createdAt, id }: ShipParams) => {
  const [created] = await database
    .insert(release)
    .values({ organizationId: projectId, version })
    .onConflictDoUpdate({ target: [release.organizationId, release.version], set: { version } })
    .returning({ id: release.id });

  if (!created) {
    throw new Error("Expected a release");
  }

  const [component] = await database
    .insert(releaseProject)
    .values({
      ...(id ? { id } : {}),
      releaseId: created.id,
      projectId,
      version,
      createdAt: new Date(createdAt),
    })
    .returning();

  if (!component) {
    throw new Error("Expected a release component");
  }

  return component;
};

describe("findPreviousReleaseProjects", () => {
  it("should find the release shipped just before a component in its project", async () => {
    const projectId = await insertTestProject(database);
    await ship({ projectId, version: "1.0.0", createdAt: "2026-09-01T00:00:00Z" });
    const previous = await ship({ projectId, version: "1.1.0", createdAt: "2026-09-02T00:00:00Z" });
    const current = await ship({ projectId, version: "1.2.0", createdAt: "2026-09-03T00:00:00Z" });
    await ship({ projectId, version: "1.3.0", createdAt: "2026-09-04T00:00:00Z" });
    const found = await findPreviousReleaseProjects({ database, components: [current] });
    expect(found.get(current.id)?.id).toBe(previous.id);
  });

  it("should answer every component from its own project in one query", async () => {
    const [web, api] = [await insertTestProject(database), await insertTestProject(database)];
    const webPrevious = await ship({
      projectId: web,
      version: "w1",
      createdAt: "2026-09-01T00:00:00Z",
    });
    const webCurrent = await ship({
      projectId: web,
      version: "w2",
      createdAt: "2026-09-02T00:00:00Z",
    });
    const apiFirst = await ship({
      projectId: api,
      version: "a1",
      createdAt: "2026-09-01T12:00:00Z",
    });
    const apiCurrent = await ship({
      projectId: api,
      version: "a2",
      createdAt: "2026-09-03T00:00:00Z",
    });
    const found = await findPreviousReleaseProjects({
      database,
      components: [webCurrent, apiCurrent, apiFirst],
    });
    expect(found.get(webCurrent.id)?.id).toBe(webPrevious.id);
    expect(found.get(apiCurrent.id)?.id).toBe(apiFirst.id);
    expect(found.get(apiFirst.id)).toBeNull();
  });

  it("should break a tie on creation time by id", async () => {
    const projectId = await insertTestProject(database);
    const createdAt = "2026-09-01T00:00:00Z";
    const earlier = await ship({ projectId, version: "a", createdAt, id: "01A" });
    const later = await ship({ projectId, version: "b", createdAt, id: "01B" });
    const found = await findPreviousReleaseProjects({ database, components: [later, earlier] });
    expect(found.get(later.id)?.id).toBe(earlier.id);
    expect(found.get(earlier.id)).toBeNull();
  });
});
