import {
  type AuditOrganizationPurgeJob,
  auditQueues,
  deleteOrganizationAuditEvents,
  recordExpiredApiTokens,
} from "@openperf/server/audit";
import type { ClickhouseConnection } from "@openperf/server/clickhouse";
import { type createBoss, type Database, handleJobs } from "@openperf/server/postgres";

interface RegisterAuditWorkersParams {
  boss: ReturnType<typeof createBoss>;
  clickhouse: ClickhouseConnection;
  database: Database;
}

export const registerAuditWorkers = async ({
  boss,
  clickhouse,
  database,
}: RegisterAuditWorkersParams) => {
  await boss.work(
    auditQueues.maintenance,
    handleJobs(() => recordExpiredApiTokens({ clickhouse, database })),
  );
  await boss.work(
    auditQueues.organizationPurge,
    handleJobs<AuditOrganizationPurgeJob>((job) => {
      return deleteOrganizationAuditEvents({ clickhouse, organizationId: job.data.organizationId });
    }),
  );
};
