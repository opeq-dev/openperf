import { afterAll, describe, expect, it } from "bun:test";

import { createTestDatabase, insertTestProject } from "../../../testing";
import { insertTestReleaseProject } from "../../libs/testing";
import { listReleaseProjects } from "./list-release-projects";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

describe("listReleaseProjects", () => {
  it("should list the components of the releases oldest first", async () => {
    const organizationId = await insertTestProject(database);
    const apiId = await insertTestProject(database, organizationId);
    const ship = (projectId: string, release: { createdAt: string; releaseVersion: string }) =>
      insertTestReleaseProject(database, {
        organizationId,
        projectId,
        version: `${projectId}@${release.releaseVersion}`,
        ...release,
      });
    const api = await ship(apiId, { releaseVersion: "1.0.0", createdAt: "2026-09-02T00:00:00Z" });
    const web = await ship(organizationId, {
      releaseVersion: "1.0.0",
      createdAt: "2026-09-01T00:00:00Z",
    });
    await ship(organizationId, { releaseVersion: "2.0.0", createdAt: "2026-09-03T00:00:00Z" });

    const rows = await listReleaseProjects({ database, releaseIds: [api.releaseId] });

    expect(rows.map((row) => row.id)).toEqual([web.id, api.id]);
  });

  it("should return no components without releases", async () => {
    expect(await listReleaseProjects({ database, releaseIds: [] })).toEqual([]);
  });
});
