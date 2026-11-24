import { afterAll, describe, expect, it } from "bun:test";

import { createTestDatabase, insertTestProject } from "../../../testing";
import { insertTestReleaseProject } from "../../libs/testing";
import { findReleaseRefs } from "./find-release-refs";

const { client, database } = createTestDatabase();

const organizationId = await insertTestProject(database);
const webId = organizationId;
const apiId = await insertTestProject(database, organizationId);

await insertTestReleaseProject(database, {
  organizationId,
  projectId: webId,
  releaseVersion: "2026.09",
  version: "web@1.4.0",
  createdAt: "2026-09-01T00:00:00Z",
});
await insertTestReleaseProject(database, {
  organizationId,
  projectId: apiId,
  releaseVersion: "2026.09",
  version: "api@2.0.0",
  createdAt: "2026-09-01T00:00:00Z",
});
await insertTestReleaseProject(database, {
  organizationId,
  projectId: apiId,
  version: "api@2.1.0",
  createdAt: "2026-09-02T00:00:00Z",
});

afterAll(() => client.close());

const findVersions = async (projectIds: string[], versions?: string[]) =>
  (await findReleaseRefs({ database, projectIds, versions }))?.map((ref) => ref.version).toSorted();

describe("findReleaseRefs", () => {
  it("should resolve a release version to the version of each project it shipped", async () => {
    expect(await findVersions([webId, apiId], ["2026.09"])).toEqual(["api@2.0.0", "web@1.4.0"]);
  });

  it("should match a project version directly", async () => {
    expect(await findVersions([webId, apiId], ["api@2.1.0"])).toEqual(["api@2.1.0"]);
  });

  it("should keep only the given projects", async () => {
    expect(await findVersions([webId], ["2026.09", "api@2.1.0"])).toEqual(["web@1.4.0"]);
  });

  it("should match nothing without projects", async () => {
    expect(await findVersions([], ["2026.09"])).toEqual([]);
  });

  it.each<{ versions: string[] | undefined }>([{ versions: undefined }, { versions: [] }])(
    "should not filter by release when versions are $versions",
    async ({ versions }) => {
      expect(await findVersions([webId], versions)).toBeUndefined();
    },
  );
});
