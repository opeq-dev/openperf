import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import { deploy } from "../../../platform/postgres";
import { createTestDatabase, insertTestProject } from "../../../testing";
import { insertTestReleaseProject } from "../../libs/testing";
import type { ReleaseListFilter } from "../../types";
import { listReleases } from "./list-releases";

const { client, database } = createTestDatabase();

const organizationId = await insertTestProject(database);
const apiId = await insertTestProject(database, organizationId);

afterAll(() => client.close());

beforeAll(async () => {
  const ship = (projectId: string, release: { createdAt: string; version: string }) =>
    insertTestReleaseProject(database, { organizationId, projectId, ...release });

  await ship(organizationId, { version: "1.0.0", createdAt: "2026-09-01T00:00:00Z" });
  const staging = await ship(apiId, { version: "1.1.0", createdAt: "2026-09-02T00:00:00Z" });
  const production = await ship(organizationId, {
    version: "2.0.0",
    createdAt: "2026-09-03T00:00:00Z",
  });
  await ship(organizationId, { version: "3.0.0", createdAt: "2026-09-20T00:00:00Z" });
  await insertTestReleaseProject(database, {
    projectId: await insertTestProject(database),
    version: "1.0.0",
    createdAt: "2026-09-02T00:00:00Z",
  });
  await database.insert(deploy).values([
    { releaseProjectId: staging.id, environment: "staging" },
    { releaseProjectId: production.id, environment: "production" },
  ]);
});

const list = async (filter: Partial<ReleaseListFilter> = {}) => {
  const { rows, total } = await listReleases({
    database,
    organizationId,
    filter: {
      from: "2026-08-31T00:00:00Z",
      to: "2026-09-10T00:00:00Z",
      limit: 10,
      offset: 0,
      ...filter,
    },
  });

  return { versions: rows.map((row) => row.version), total };
};

describe("listReleases", () => {
  it("should list the releases of the organization in the window newest first", async () => {
    expect(await list()).toEqual({ versions: ["2.0.0", "1.1.0", "1.0.0"], total: 3 });
  });

  it("should count every matching release while returning one page", async () => {
    expect(await list({ limit: 1, offset: 1 })).toEqual({ versions: ["1.1.0"], total: 3 });
  });

  it.each<{ filter: Partial<ReleaseListFilter>; name: string; versions: string[] }>([
    { name: "a version fragment", filter: { version: "1.1" }, versions: ["1.1.0"] },
    { name: "a project", filter: { projectIds: [apiId] }, versions: ["1.1.0"] },
    { name: "a deploy environment", filter: { environment: ["production"] }, versions: ["2.0.0"] },
  ])("should keep only the releases matching $name", async ({ filter, versions }) => {
    expect(await list(filter)).toEqual({ versions, total: versions.length });
  });
});
