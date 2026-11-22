import type { ClickhouseConnection, ReadCache } from "@openperf/server/clickhouse";
import { cleanupProject, ingestQueueOptions, ingestQueues } from "@openperf/server/ingest";
import { type Database, project } from "@openperf/server/postgres";
import type { S3Client } from "bun";
import { eq } from "drizzle-orm";

import { seedProject } from "./seed-project";

interface SeedDemoProjectParams {
  cache: Pick<ReadCache, "invalidateProjects">;
  connection: ClickhouseConnection;
  database: Database;
  projectId: string;
  retryCount: number;
  storage: null | Pick<S3Client, "delete" | "file" | "list" | "write">;
}

export const seedDemoProject = async (params: SeedDemoProjectParams) => {
  try {
    await seedProject({
      ...params,
      author: { type: "system", id: "demo", label: "OpenPerf Demo" },
      project: params.projectId,
      days: 3,
      volume: 1,
      seed: params.projectId,
      only: new Set(),
      platform: "all",
      reset: params.retryCount > 0,
    });
  } catch (error) {
    const [found] = await params.database
      .select({ id: project.id })
      .from(project)
      .where(eq(project.id, params.projectId));

    if (found) {
      if (params.retryCount >= ingestQueueOptions[ingestQueues.demoProjectSeed].retryLimit) {
        await params.database
          .update(project)
          .set({ demo: "failed" })
          .where(eq(project.id, params.projectId));
      }

      throw error;
    }
  }

  await params.cache.invalidateProjects([params.projectId]);

  const [ready] = await params.database
    .update(project)
    .set({ demo: "ready" })
    .where(eq(project.id, params.projectId))
    .returning({ id: project.id });

  if (!ready) {
    await cleanupProject({
      clickhouse: params.connection,
      storage: params.storage,
      projectId: params.projectId,
    });
  }
};
