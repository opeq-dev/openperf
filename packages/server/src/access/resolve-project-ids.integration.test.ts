import { afterAll, describe, expect, it } from "bun:test";

import { createTestDatabase, insertTestProject } from "../testing";
import { resolveProjectIds } from "./resolve-project-ids";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

const insertOrganization = async () => {
  const organizationId = await insertTestProject(database);

  return {
    organizationId,
    projectIds: [organizationId, await insertTestProject(database, organizationId)],
  };
};

describe("resolveProjectIds", () => {
  it("should return every project of the organization when none are requested", async () => {
    const { organizationId, projectIds } = await insertOrganization();

    expect((await resolveProjectIds({ database, organizationId }))?.toSorted()).toEqual(
      projectIds.toSorted(),
    );
  });

  it("should return the requested projects of the organization", async () => {
    const { organizationId, projectIds } = await insertOrganization();
    const [first = ""] = projectIds;

    expect(
      await resolveProjectIds({ database, organizationId, requestedProjectIds: [first, first] }),
    ).toEqual([first]);
  });

  it("should return null when a requested project belongs to another organization", async () => {
    const { organizationId, projectIds } = await insertOrganization();
    const foreign = await insertTestProject(database);

    expect(
      await resolveProjectIds({
        database,
        organizationId,
        requestedProjectIds: [...projectIds, foreign],
      }),
    ).toBeNull();
  });
});
