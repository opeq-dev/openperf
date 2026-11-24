import { afterAll, describe, expect, it } from "bun:test";

import { errorGroup } from "@openperf/server/postgres";
import { buildTestErrorRow, createTestDatabase, insertTestProject } from "@openperf/server/testing";

import { createTestSeederClickhouse, TEST_SEEDER_DATABASE_URL } from "../testing";
import { checkTriage } from "./check-triage";

const { client, database } = createTestDatabase(TEST_SEEDER_DATABASE_URL);
const connection = createTestSeederClickhouse();

afterAll(async () => {
  await Promise.all([client.close(), connection.close()]);
});

const insertResolvedGroup = async (eventAt: string) => {
  const projectId = await insertTestProject(database);
  await database.insert(errorGroup).values({
    projectId,
    fingerprint: "f1",
    type: "TypeError",
    message: "boom",
    level: "error",
    platform: "browser",
    status: "resolved",
    statusChangedAt: new Date("2026-11-01T12:00:00.000Z"),
    firstSeenAt: new Date("2026-11-01T00:00:00.000Z"),
  });
  const values = [
    buildTestErrorRow({
      id: crypto.randomUUID(),
      project_id: projectId,
      fingerprint: "f1",
      timestamp: eventAt,
    }),
  ];
  await connection.insert({ table: "error_events", columns: Object.keys(values[0] ?? {}), values });

  return projectId;
};

describe("checkTriage", () => {
  it("should report a resolved group that received an event after it was resolved", async () => {
    const projectId = await insertResolvedGroup("2026-11-01T13:00:00.000000Z");

    await expect(checkTriage({ connection, database, projectIds: [projectId] })).rejects.toThrow(
      "Resolved error groups received later events (R10): f1",
    );
  });

  it.each([
    { name: "events before the resolution", eventAt: "2026-11-01T11:00:00.000000Z", skip: null },
    { name: "the skipped regression", eventAt: "2026-11-01T13:00:00.000000Z", skip: "f1" },
  ])("should accept $name", async ({ eventAt, skip }) => {
    const projectId = await insertResolvedGroup(eventAt);

    await expect(
      checkTriage({ connection, database, projectIds: [projectId], skip }),
    ).resolves.toBeUndefined();
  });
});
