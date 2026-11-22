import { seedDemoProject } from "@openperf/seeder";
import type { ClickhouseConnection, ReadCache } from "@openperf/server/clickhouse";
import {
  cleanupProject,
  type DemoProjectSeedJob,
  ingestQueues,
  type ProjectCleanupJob,
} from "@openperf/server/ingest";
import { type createBoss, type Database, handleJobs } from "@openperf/server/postgres";
import type { S3Client } from "bun";

interface RegisterProjectWorkersParams {
  boss: ReturnType<typeof createBoss>;
  cache: ReadCache;
  clickhouse: ClickhouseConnection;
  database: Database;
  storage: null | S3Client;
}

export const registerProjectWorkers = async (params: RegisterProjectWorkersParams) => {
  await params.boss.work(
    ingestQueues.projectCleanup,
    handleJobs<ProjectCleanupJob>((job) => {
      return cleanupProject({
        clickhouse: params.clickhouse,
        storage: params.storage,
        projectId: job.data.projectId,
      });
    }),
  );
  await params.boss.work(
    ingestQueues.demoProjectSeed,
    handleJobs<DemoProjectSeedJob>((job) => {
      return seedDemoProject({
        cache: params.cache,
        connection: params.clickhouse,
        database: params.database,
        storage: params.storage,
        projectId: job.data.projectId,
        retryCount: job.retryCount,
      });
    }),
  );
};
