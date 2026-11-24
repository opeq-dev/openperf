import { afterAll, describe, expect, it, vi } from "bun:test";

import { demoServices, ingestQueueOptions, ingestQueues } from "@openperf/server/ingest";
import { project } from "@openperf/server/postgres";
import {
  createTestClickhouse,
  createTestDatabase,
  insertTestProject,
} from "@openperf/server/testing";
import { and, eq, isNotNull } from "drizzle-orm";

import { createTestSeederClickhouse, TEST_SEEDER_DATABASE_URL } from "./libs/testing";
import { seedDemo } from "./seed-demo";

const { client, database } = createTestDatabase(TEST_SEEDER_DATABASE_URL);
const clickhouse = createTestSeederClickhouse();
const cache = { invalidateProjects: () => Promise.resolve() };

afterAll(async () => {
  await Promise.all([client.close(), clickhouse.close()]);
});

const insertDemoProjects = async (services: readonly (typeof demoServices)[number][]) => {
  const organizationId = await insertTestProject(database);
  await database.insert(project).values(
    services.map((service) => ({
      id: crypto.randomUUID(),
      organizationId,
      name: service.name,
      slug: service.key,
      type: service.type,
      color: service.color,
      dsn: crypto.randomUUID(),
      demo: "seeding" as const,
    })),
  );

  return organizationId;
};

const readDemoStates = async (organizationId: string) => {
  const rows = await database
    .select({ demo: project.demo })
    .from(project)
    .where(and(eq(project.organizationId, organizationId), isNotNull(project.demo)));

  return [...new Set(rows.map((row) => row.demo))];
};

describe("seedDemo", () => {
  it("should finish without seeding when the demo projects were deleted", async () => {
    await expect(
      seedDemo({
        cache,
        connection: clickhouse,
        database,
        organizationId: crypto.randomUUID(),
        retryCount: 0,
        storage: null,
      }),
    ).resolves.toBeUndefined();
  });

  it("should fail the rest of the demo when one of its projects was deleted", async () => {
    const organizationId = await insertDemoProjects(demoServices.slice(1));
    await seedDemo({
      cache,
      connection: clickhouse,
      database,
      organizationId,
      retryCount: 0,
      storage: null,
    });
    expect(await readDemoStates(organizationId)).toEqual(["failed"]);
  });

  it.each([
    {
      attempt: "the last",
      retryCount: ingestQueueOptions[ingestQueues.demoProjectSeed].retryLimit,
      demo: "failed",
    },
    { attempt: "the first", retryCount: 0, demo: "seeding" },
  ] as const)(
    "should leave the demo projects $demo when $attempt attempt fails",
    async ({ retryCount, demo }) => {
      const organizationId = await insertDemoProjects(demoServices);
      const missing = createTestClickhouse("missing_database");

      await expect(
        seedDemo({
          cache,
          connection: missing,
          database,
          organizationId,
          retryCount,
          storage: null,
        }),
      ).rejects.toThrow("missing_database");
      await missing.close();

      expect(await readDemoStates(organizationId)).toEqual([demo]);
    },
  );

  it("should mark the demo ready and clean up a project deleted while it was seeding", async () => {
    const organizationId = await insertDemoProjects(demoServices);
    const [deleted] = await database
      .select({ id: project.id })
      .from(project)
      .where(and(eq(project.organizationId, organizationId), isNotNull(project.demo)))
      .limit(1);
    const deleteRows = vi.spyOn(clickhouse, "command").mockResolvedValue();

    await seedDemo({
      cache: {
        invalidateProjects: async () => {
          await database.delete(project).where(eq(project.id, deleted?.id ?? ""));
        },
      },
      connection: clickhouse,
      database,
      organizationId,
      retryCount: 0,
      storage: null,
    });
    const parameters = deleteRows.mock.calls.map(([, bound]) => bound);
    deleteRows.mockRestore();

    expect(await readDemoStates(organizationId)).toEqual(["ready"]);
    expect(parameters.length).toBeGreaterThan(0);
    expect(parameters).toEqual(parameters.map(() => ({ projectId: deleted?.id })));
  });
});
