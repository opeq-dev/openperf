import { ingestQueueOptions, ingestQueues } from "@openperf/server/ingest";
import { project } from "@openperf/server/postgres";
import {
  createTestClickhouse,
  createTestDatabase,
  insertTestProject,
} from "@openperf/server/testing";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vite-plus/test";

import { createTestSeederClickhouse } from "./libs/testing";
import { seedDemoProject } from "./seed-demo-project";

const { client, database } = createTestDatabase();
const clickhouse = createTestSeederClickhouse();
const cache = { invalidateProjects: () => Promise.resolve() };

afterAll(async () => {
  await Promise.all([client.close(), clickhouse.close()]);
});

describe("seedDemoProject", () => {
  it(
    "should finish without failing when the demo project was deleted",
    { timeout: 120_000 },
    async () => {
      await expect(
        seedDemoProject({
          cache,
          connection: clickhouse,
          database,
          projectId: crypto.randomUUID(),
          retryCount: 0,
          storage: null,
        }),
      ).resolves.toBeUndefined();
    },
  );

  it.each([
    {
      attempt: "the last",
      retryCount: ingestQueueOptions[ingestQueues.demoProjectSeed].retryLimit,
      demo: "failed",
    },
    { attempt: "the first", retryCount: 0, demo: "seeding" },
  ] as const)(
    "should leave the demo project $demo when $attempt attempt fails",
    async ({ retryCount, demo }) => {
      const projectId = await insertTestProject(database);
      await database.update(project).set({ demo: "seeding" }).where(eq(project.id, projectId));
      const missing = createTestClickhouse("missing_database");

      await expect(
        seedDemoProject({
          cache,
          connection: missing,
          database,
          projectId,
          retryCount,
          storage: null,
        }),
      ).rejects.toThrow("missing_database");
      await missing.close();

      const [row] = await database
        .select({ demo: project.demo })
        .from(project)
        .where(eq(project.id, projectId));
      expect(row).toEqual({ demo });
    },
  );
});
