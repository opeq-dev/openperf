import { afterAll, describe, expect, it } from "bun:test";

import { createTestDatabase, insertTestProject } from "../../../testing";
import { insertTestReleaseProject } from "../../libs/testing";
import { findRelease } from "./find-release";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

describe("findRelease", () => {
  it("should return the release of the organization", async () => {
    const organizationId = await insertTestProject(database);
    const { releaseId } = await insertTestReleaseProject(database, {
      projectId: organizationId,
      version: "1.0.0",
      createdAt: "2026-09-01T00:00:00Z",
    });

    expect(await findRelease({ database, id: releaseId, organizationId })).toMatchObject({
      id: releaseId,
      organizationId,
      version: "1.0.0",
    });
  });

  it("should not return a release of another organization", async () => {
    const { releaseId } = await insertTestReleaseProject(database, {
      projectId: await insertTestProject(database),
      version: "1.0.0",
      createdAt: "2026-09-01T00:00:00Z",
    });

    expect(
      await findRelease({
        database,
        id: releaseId,
        organizationId: await insertTestProject(database),
      }),
    ).toBeNull();
  });
});
