import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it } from "vite-plus/test";

import { errorGroup, syncCursor } from "../../../platform/postgres";
import { createTestClickhouse, createTestDatabase, insertTestProject } from "../../../testing";
import { ERROR_GROUPS_TABLE } from "../../constants";
import { buildTestErrorObservation } from "../../libs/testing";
import { observeErrorGroups } from "./observe-error-groups";
import { syncErrorGroups } from "./sync-error-groups";

const { client, database } = createTestDatabase();
const connection = createTestClickhouse();

afterAll(async () => {
  await Promise.all([client.close(), connection.close()]);
});

beforeEach(async () => {
  await database.delete(syncCursor).where(eq(syncCursor.name, ERROR_GROUPS_TABLE));
});

const readSynced = (projectId: string) =>
  connection.read<{ fingerprint: string; handled: string; status: string }>(
    `SELECT fingerprint, status, handled FROM ${ERROR_GROUPS_TABLE} FINAL WHERE project_id = {projectId:String} ORDER BY fingerprint`,
    { projectId },
  );

const seedGroup = async () => {
  const observation = buildTestErrorObservation({ projectId: await insertTestProject(database) });
  await observeErrorGroups({ database, observations: [observation] });
  return observation;
};

describe("syncErrorGroups", () => {
  it("should copy every group across pages when no cursor is stored", async () => {
    const projectId = await insertTestProject(database);
    await observeErrorGroups({
      database,
      observations: ["a", "b", "c", "d", "e"].map((fingerprint) =>
        buildTestErrorObservation({
          projectId,
          fingerprint,
          handled: fingerprint === "a" ? true : null,
        }),
      ),
    });
    const synced = await syncErrorGroups({ connection, database, pageSize: 2 });
    expect(synced).toBeGreaterThanOrEqual(5);
    expect(await readSynced(projectId)).toEqual([
      { fingerprint: "a", status: "unresolved", handled: "handled" },
      { fingerprint: "b", status: "unresolved", handled: "unknown" },
      { fingerprint: "c", status: "unresolved", handled: "unknown" },
      { fingerprint: "d", status: "unresolved", handled: "unknown" },
      { fingerprint: "e", status: "unresolved", handled: "unknown" },
    ]);
  });

  it("should skip groups updated before the stored cursor", async () => {
    const { projectId } = await seedGroup();
    await syncErrorGroups({ connection, database });
    await database
      .update(errorGroup)
      .set({ status: "resolved", revision: 2, updatedAt: new Date("2026-01-01T00:00:00Z") })
      .where(eq(errorGroup.projectId, projectId));
    await syncErrorGroups({ connection, database });
    expect(await readSynced(projectId)).toMatchObject([{ status: "unresolved" }]);
  });

  it("should catch up on changes made since the last successful sync", async () => {
    const { projectId } = await seedGroup();
    await syncErrorGroups({ connection, database });
    const cursor = new Date(Date.now() - 20 * 60_000);
    await database
      .update(syncCursor)
      .set({ syncedAt: cursor })
      .where(eq(syncCursor.name, ERROR_GROUPS_TABLE));
    await database
      .update(errorGroup)
      .set({ status: "resolved", revision: 2, updatedAt: new Date(Date.now() - 10 * 60_000) })
      .where(eq(errorGroup.projectId, projectId));
    await expect(
      syncErrorGroups({
        connection: { insert: () => Promise.reject(new Error("clickhouse down")) },
        database,
      }),
    ).rejects.toThrow("clickhouse down");
    expect(
      await database.select().from(syncCursor).where(eq(syncCursor.name, ERROR_GROUPS_TABLE)),
    ).toMatchObject([{ syncedAt: cursor }]);
    await syncErrorGroups({ connection, database });
    expect(await readSynced(projectId)).toMatchObject([{ status: "resolved" }]);
  });

  it("should pick up a group changed without an explicit update time", async () => {
    const { projectId } = await seedGroup();
    await database
      .update(errorGroup)
      .set({ updatedAt: new Date(Date.now() - 60 * 60_000) })
      .where(eq(errorGroup.projectId, projectId));
    await syncErrorGroups({ connection, database });
    await database
      .update(errorGroup)
      .set({ status: "ignored", revision: 2 })
      .where(eq(errorGroup.projectId, projectId));
    await syncErrorGroups({ connection, database });
    expect(await readSynced(projectId)).toMatchObject([{ status: "ignored" }]);
  });

  it("should replace the clickhouse copy with a newer revision", async () => {
    const observation = await seedGroup();
    await syncErrorGroups({ connection, database });
    await database
      .update(errorGroup)
      .set({ status: "resolved", statusChangedAt: new Date("2026-09-12T01:00:00Z") })
      .where(eq(errorGroup.projectId, observation.projectId));
    await observeErrorGroups({
      database,
      observations: [{ ...observation, timestamp: "2026-09-12T02:00:00.000Z" }],
    });
    await syncErrorGroups({ connection, database });
    expect(await readSynced(observation.projectId)).toEqual([
      { fingerprint: "f1", status: "regressed", handled: "unknown" },
    ]);
  });
});
