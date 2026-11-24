import { afterAll, describe, expect, it } from "bun:test";

import { inboundFilters } from "@openperf/shared";
import { eq } from "drizzle-orm";

import { project } from "../../../platform/postgres";
import { createTestDatabase, insertTestProject } from "../../../testing";
import { resolveProjectKey } from "./resolve-project-key";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

describe("resolveProjectKey", () => {
  it("should resolve the key of a project to its ingest settings", async () => {
    const projectId = await insertTestProject(database);
    await database
      .update(project)
      .set({ allowedOrigins: ["https://shop.test"], filteredQueryParams: ["token"] })
      .where(eq(project.id, projectId));

    expect(await resolveProjectKey(database, projectId)).toEqual({
      projectId,
      allowedOrigins: ["https://shop.test"],
      filteredQueryParams: ["token"],
      inboundFilters: [...inboundFilters],
    });
  });

  it("should not resolve the key of a demo project", async () => {
    const projectId = await insertTestProject(database);
    await database.update(project).set({ demo: "ready" }).where(eq(project.id, projectId));

    expect(await resolveProjectKey(database, projectId)).toBeNull();
  });

  it.each(["", "opf_unknown"])("should not resolve the key %p", async (dsn) => {
    expect(await resolveProjectKey(database, dsn)).toBeNull();
  });
});
