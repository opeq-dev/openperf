import { afterAll, describe, expect, it, vi } from "bun:test";

import { errorGroup, release, releaseProject } from "@openperf/server/postgres";
import { createTestDatabase, insertTestProject } from "@openperf/server/testing";
import { eq, inArray } from "drizzle-orm";

import { resetProjectTelemetry } from "./reset-project-telemetry";
import { createTestSeederClickhouse, TEST_SEEDER_DATABASE_URL } from "./testing";

const { client, database } = createTestDatabase(TEST_SEEDER_DATABASE_URL);
const connection = createTestSeederClickhouse();

afterAll(async () => {
  await Promise.all([client.close(), connection.close()]);
});

const insertTelemetry = async () => {
  const projectId = await insertTestProject(database);
  const [created] = await database
    .insert(release)
    .values({ organizationId: projectId, version: "1.0.0" })
    .returning({ id: release.id });
  await database
    .insert(releaseProject)
    .values({ releaseId: created?.id ?? "", projectId, version: "1.0.0" });
  await database.insert(errorGroup).values({
    projectId,
    fingerprint: "f1",
    type: "TypeError",
    message: "boom",
    level: "error",
    platform: "browser",
    status: "unresolved",
    firstSeenAt: new Date("2026-09-01T00:00:00.000Z"),
  });

  return projectId;
};

const countRows = async (projectIds: string[]) => {
  const [groups, components] = await Promise.all([
    database.select().from(errorGroup).where(inArray(errorGroup.projectId, projectIds)),
    database.select().from(releaseProject).where(inArray(releaseProject.projectId, projectIds)),
  ]);

  return { groups: groups.length, components: components.length };
};

describe("resetProjectTelemetry", () => {
  it("should delete the telemetry, error groups and releases of the given projects only", async () => {
    const [reset, kept] = [await insertTelemetry(), await insertTelemetry()];
    const command = vi.spyOn(connection, "command").mockResolvedValue();

    await resetProjectTelemetry({ connection, database, projectIds: [reset] });

    expect(command.mock.calls.length).toBeGreaterThan(0);
    expect(command.mock.calls.map(([, parameters]) => parameters)).toEqual(
      command.mock.calls.map(() => ({ projectIds: [reset] })),
    );
    expect(await countRows([reset])).toEqual({ groups: 0, components: 0 });
    expect(await countRows([kept])).toEqual({ groups: 1, components: 1 });
    expect(await database.select().from(release).where(eq(release.organizationId, reset))).toEqual(
      [],
    );
  });
});
