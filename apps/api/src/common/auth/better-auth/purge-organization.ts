import { type AuditOrganizationPurgeJob, auditQueues } from "@openperf/server/audit";
import type { Cache } from "@openperf/server/cache";
import {
  ingestQueues,
  invalidateProjectKey,
  type ProjectCleanupJob,
} from "@openperf/server/ingest";
import { type Database, organization, project } from "@openperf/server/postgres";
import { eq } from "drizzle-orm";

import type { JobQueueService } from "../../jobs";

interface PurgeOrganizationParams {
  cache: Pick<Cache, "delete">;
  database: Database;
  jobs: Pick<JobQueueService, "send">;
  organizationId: string;
}

export const purgeOrganization = async ({
  cache,
  database,
  jobs,
  organizationId,
}: PurgeOrganizationParams) => {
  const projects = await database.transaction(async (transaction) => {
    await transaction
      .select({ id: organization.id })
      .from(organization)
      .where(eq(organization.id, organizationId))
      .for("update");
    const rows = await transaction
      .delete(project)
      .where(eq(project.organizationId, organizationId))
      .returning({ id: project.id, dsn: project.dsn });

    await Promise.all([
      ...rows.map((row) =>
        jobs.send({
          name: ingestQueues.projectCleanup,
          data: { projectId: row.id } satisfies ProjectCleanupJob,
          transaction,
        }),
      ),
      jobs.send({
        name: auditQueues.organizationPurge,
        data: { organizationId } satisfies AuditOrganizationPurgeJob,
        transaction,
      }),
    ]);
    await transaction.delete(organization).where(eq(organization.id, organizationId));

    return rows;
  });

  await Promise.all(projects.map((row) => invalidateProjectKey(cache, row.dsn)));
};
