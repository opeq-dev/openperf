import type { ClickhouseConnection, ReadCache } from "@openperf/server/clickhouse";
import {
  cleanupProject,
  demoServices,
  ingestQueueOptions,
  ingestQueues,
} from "@openperf/server/ingest";
import { type Database, project } from "@openperf/server/postgres";
import type { S3Client } from "bun";
import { and, eq, isNotNull } from "drizzle-orm";

import { seedOrganization } from "./seed-organization";

interface SeedDemoParams {
  cache: Pick<ReadCache, "invalidateProjects">;
  connection: ClickhouseConnection;
  database: Database;
  organizationId: string;
  retryCount: number;
  storage: null | Pick<S3Client, "delete" | "file" | "list" | "write">;
}

export const seedDemo = async (params: SeedDemoParams) => {
  const demo = and(eq(project.organizationId, params.organizationId), isNotNull(project.demo));
  const targets = await params.database.select({ id: project.id }).from(project).where(demo);

  if (targets.length < demoServices.length) {
    await params.database.update(project).set({ demo: "failed" }).where(demo);
    return;
  }

  try {
    await seedOrganization({
      ...params,
      author: { type: "system", id: "demo", label: "OpenPerf Demo" },
      organization: params.organizationId,
      days: 3,
      volume: 1,
      seed: params.organizationId,
      only: new Set(),
      platform: "all",
      reset: params.retryCount > 0,
    });
  } catch (error) {
    if (params.retryCount >= ingestQueueOptions[ingestQueues.demoProjectSeed].retryLimit) {
      await params.database.update(project).set({ demo: "failed" }).where(demo);
    }

    throw error;
  }

  await params.cache.invalidateProjects(targets.map((target) => target.id));

  const ready = await params.database
    .update(project)
    .set({ demo: "ready" })
    .where(demo)
    .returning({ id: project.id });

  await Promise.all(
    targets
      .filter((target) => !ready.some((row) => row.id === target.id))
      .map((target) =>
        cleanupProject({
          clickhouse: params.connection,
          storage: params.storage,
          projectId: target.id,
        }),
      ),
  );
};
