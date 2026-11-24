import { afterAll, describe, expect, it } from "bun:test";

import { createTestDatabase, insertTestProject } from "../../../testing";
import { buildTestErrorObservation } from "../../libs/testing";
import { getGroupKey, observeErrorGroups } from "../grouping";
import { findErrorGroup } from "./find-error-group";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

const insertGroup = async () => {
  const projectId = await insertTestProject(database);
  const groups = await observeErrorGroups({
    database,
    observations: [buildTestErrorObservation({ projectId })],
  });
  const group = groups.get(getGroupKey(projectId, "f1"));

  if (!group) {
    throw new Error("Expected an error group");
  }

  return group;
};

describe("findErrorGroup", () => {
  it("should return the triage of a group in the given projects", async () => {
    const group = await insertGroup();

    expect(
      await findErrorGroup({ database, projectIds: [group.projectId], id: group.id }),
    ).toMatchObject({
      id: group.id,
      projectId: group.projectId,
      fingerprint: "f1",
      status: "unresolved",
      firstSeenAt: "2026-09-12T00:00:00.000Z",
    });
  });

  it.each([
    { name: "another project", projectIds: () => ["other"] },
    { name: "no projects", projectIds: () => [] },
  ])("should report a group of $name as not found", async ({ projectIds }) => {
    const group = await insertGroup();

    await expect(
      findErrorGroup({ database, projectIds: projectIds(), id: group.id }),
    ).rejects.toMatchObject({ kind: "not_found", code: "ERROR_GROUP_NOT_FOUND" });
  });
});
