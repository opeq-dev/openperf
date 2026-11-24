import { afterAll, describe, expect, it } from "bun:test";

import { createTestDatabase, insertTestProject } from "../../../testing";
import { buildTestErrorObservation } from "../../libs/testing";
import { getGroupKey, observeErrorGroups } from "../grouping";
import { findErrorGroupIds } from "./find-error-group-ids";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

describe("findErrorGroupIds", () => {
  it("should key the ids of the known groups by project and fingerprint", async () => {
    const projectId = await insertTestProject(database);
    const groups = await observeErrorGroups({
      database,
      observations: ["f1", "f2"].map((fingerprint) =>
        buildTestErrorObservation({ projectId, fingerprint }),
      ),
    });
    const key = getGroupKey(projectId, "f1");

    expect(
      await findErrorGroupIds({
        database,
        projectIds: [projectId],
        fingerprints: ["f1", "f1", "f3"],
      }),
    ).toEqual(new Map([[key, groups.get(key)?.id ?? ""]]));
  });

  it.each([
    { projectIds: [], fingerprints: ["f1"] },
    { projectIds: ["web"], fingerprints: [] },
  ])(
    "should find nothing for projects $projectIds and fingerprints $fingerprints",
    async ({ projectIds, fingerprints }) => {
      expect(await findErrorGroupIds({ database, projectIds, fingerprints })).toEqual(new Map());
    },
  );
});
