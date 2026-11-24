import { afterAll, describe, expect, it, vi } from "bun:test";

import { errorGroup, member, project } from "@openperf/server/postgres";
import { createObjectStorage } from "@openperf/server/storage";
import { createTestDatabase, insertTestProject, insertTestUser } from "@openperf/server/testing";
import { eq, inArray } from "drizzle-orm";

import type { SeedProgress } from "./libs";
import {
  createTestSeederClickhouse,
  TEST_SEEDER_DATABASE_URL,
  TEST_SEEDER_STORAGE,
} from "./libs/testing";
import { seedOrganization } from "./seed-organization";

const { client, database } = createTestDatabase(TEST_SEEDER_DATABASE_URL);
const clickhouse = createTestSeederClickhouse();

afterAll(async () => {
  await Promise.all([client.close(), clickhouse.close()]);
});

const organizationId = await insertTestProject(database);
const authorId = await insertTestUser(database);
await database.insert(member).values({
  id: crypto.randomUUID(),
  organizationId,
  userId: authorId,
  role: "owner",
});

const summary = await seedOrganization({
  connection: clickhouse,
  database,
  organization: organizationId,
  days: 4,
  volume: 1,
  seed: "integration",
  only: new Set(),
  platform: "all",
  reset: false,
  storage: createObjectStorage(TEST_SEEDER_STORAGE),
});

const projectIds = (
  await database
    .select({ id: project.id })
    .from(project)
    .where(eq(project.organizationId, organizationId))
).map((row) => row.id);

const countRows = async (table: string) => {
  const [row] = await clickhouse.read<{ total: string }>(
    `SELECT count() AS total FROM ${table} WHERE project_id IN {projectIds:Array(String)}`,
    { projectIds },
  );
  return Number(row?.total ?? 0);
};

describe("seedOrganization", () => {
  it("should write spans, logs and error events through the ingest path", async () => {
    expect(summary).toMatchObject({ projects: 6, regressed: true });
    expect(await countRows("spans")).toBe(summary.spans);
    expect(await countRows("logs")).toBeGreaterThanOrEqual(summary.logs);
    expect(await countRows("error_events")).toBeGreaterThanOrEqual(summary.errors);
  });

  it("should triage error groups on behalf of the organization owner", async () => {
    const groups = await database
      .select({ status: errorGroup.status, changedBy: errorGroup.statusChangedBy })
      .from(errorGroup)
      .where(inArray(errorGroup.projectId, projectIds));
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
       WHERE project_id IN {projectIds:Array(String)} AND platform = 'browser' AND raw_stack != ''
         AND position(stack, 'src/web/') > 0`,
      { projectIds },
    );
    expect(summary.sourceMaps).toBeGreaterThan(0);
    expect(Number(row?.total ?? 0)).toBeGreaterThan(0);
  });

  it("should date the audit trail of triage in the seeded past", async () => {
    const rows = await clickhouse.read<{ occurredAt: string }>(
      `SELECT toString(occurred_at) AS occurredAt FROM audit_events
       WHERE organization_id = {organizationId:String} AND action = 'error_group.status_changed'`,
      { organizationId },
    );
    expect(rows.length).toBeGreaterThanOrEqual(3);
    expect(rows.some((row) => Date.parse(`${row.occurredAt}Z`) < Date.now() - 60 * 60_000)).toBe(
      true,
    );
  });
});

const seedSubset = async (
  signal: "errors" | "traces",
  onProgress?: (item: SeedProgress) => void,
) => {
  const subsetId = await insertTestProject(database);
  const seeded = await seedOrganization({
    connection: clickhouse,
    database,
    organization: subsetId,
    days: 1,
    volume: 1,
    seed: `subset-${signal}`,
    only: new Set([signal]),
    platform: "server",
    reset: false,
    storage: null,
    onProgress,
  });

  return { organizationId: subsetId, seeded };
};

describe("seedOrganization with a subset of signals", () => {
  it("should seed only the requested signal and report every batch", async () => {
    const progress: SeedProgress[] = [];
    const { seeded } = await seedSubset("traces", (item) => progress.push(item));

    expect(seeded).toMatchObject({ logs: 0, errors: 0, regressed: false });
    expect(seeded.spans).toBeGreaterThan(0);
    expect(
      progress.reduce((total, item) => total + (item.type === "batch" ? item.spans : 0), 0),
    ).toBe(seeded.spans);
  });

  it("should triage as the seeder when the organization has no members", async () => {
    const { organizationId: subsetId } = await seedSubset("errors");
    const rows = await clickhouse.read<{ actorId: string }>(
      `SELECT DISTINCT actor_id AS actorId FROM audit_events
       WHERE organization_id = {organizationId:String} AND action = 'error_group.status_changed'`,
      { organizationId: subsetId },
    );

    expect(rows).toEqual([{ actorId: "seeder" }]);
  });
});

describe("seedOrganization of a large window", () => {
  it("should announce the row estimate and the reset before touching any telemetry", async () => {
    const progress: SeedProgress[] = [];
    const read = vi.spyOn(clickhouse, "read").mockRejectedValueOnce(new Error("stopped"));

    await expect(
      seedOrganization({
        connection: clickhouse,
        database,
        organization: await insertTestProject(database),
        days: 365,
        volume: 10,
        seed: "large",
        only: new Set(),
        platform: "all",
        reset: true,
        storage: null,
        onProgress: (item) => progress.push(item),
      }),
    ).rejects.toThrow("stopped");
    read.mockRestore();

    expect(progress.map((item) => item.type)).toEqual(["estimate", "reset"]);
  });
});
