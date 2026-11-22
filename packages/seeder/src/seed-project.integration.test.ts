import { errorGroup, member } from "@openperf/server/postgres";
import { createObjectStorage } from "@openperf/server/storage";
import { createTestDatabase, insertTestProject, insertTestUser } from "@openperf/server/testing";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vite-plus/test";

import { createTestSeederClickhouse, TEST_SEEDER_STORAGE } from "./libs/testing";
import { seedProject } from "./seed-project";

const { client, database } = createTestDatabase();
const clickhouse = createTestSeederClickhouse();

afterAll(async () => {
  await Promise.all([client.close(), clickhouse.close()]);
});

const projectId = await insertTestProject(database);
const authorId = await insertTestUser(database);
await database.insert(member).values({
  id: crypto.randomUUID(),
  organizationId: projectId,
  userId: authorId,
  role: "owner",
});

const summary = await seedProject({
  connection: clickhouse,
  database,
  project: projectId,
  days: 4,
  volume: 1,
  seed: "integration",
  only: new Set(),
  platform: "all",
  reset: false,
  storage: createObjectStorage(TEST_SEEDER_STORAGE),
});

const countRows = async (table: string) => {
  const [row] = await clickhouse.read<{ total: string }>(
    `SELECT count() AS total FROM ${table} WHERE project_id = {projectId:String}`,
    { projectId },
  );
  return Number(row?.total ?? 0);
};

describe("seedProject", () => {
  it("should write spans, logs and error events through the ingest path", async () => {
    expect(summary).toMatchObject({ projectId, regressed: true });
    expect(await countRows("spans")).toBe(summary.spans);
    expect(await countRows("logs")).toBeGreaterThanOrEqual(summary.logs);
    expect(await countRows("error_events")).toBeGreaterThanOrEqual(summary.errors);
  });

  it("should triage error groups on behalf of the organization owner", async () => {
    const groups = await database
      .select({ status: errorGroup.status, changedBy: errorGroup.statusChangedBy })
      .from(errorGroup)
      .where(eq(errorGroup.projectId, projectId));
    const triaged = groups.filter((group) => group.status !== "unresolved");
    expect(new Set(triaged.map((group) => group.status))).toEqual(
      new Set(["resolved", "ignored", "regressed"]),
    );
    expect(
      triaged
        .filter((group) => group.status !== "regressed")
        .every((group) => group.changedBy === authorId),
    ).toBe(true);
  });

  it("should symbolicate browser errors with the uploaded source maps", async () => {
    const [row] = await clickhouse.read<{ total: string }>(
      `SELECT count() AS total FROM error_events
       WHERE project_id = {projectId:String} AND platform = 'browser' AND raw_stack != ''
         AND position(stack, 'src/web/') > 0`,
      { projectId },
    );
    expect(summary.sourceMaps).toBeGreaterThan(0);
    expect(Number(row?.total ?? 0)).toBeGreaterThan(0);
  });

  it("should date the audit trail of triage in the seeded past", async () => {
    const rows = await clickhouse.read<{ occurredAt: string }>(
      `SELECT toString(occurred_at) AS occurredAt FROM audit_events
       WHERE organization_id = {projectId:String} AND action = 'error_group.status_changed'`,
      { projectId },
    );
    expect(rows.length).toBeGreaterThanOrEqual(3);
    expect(rows.some((row) => Date.parse(`${row.occurredAt}Z`) < Date.now() - 60 * 60_000)).toBe(
      true,
    );
  });
});
