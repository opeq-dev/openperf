import { type Database, deploy, release, releaseProject } from "@openperf/server/postgres";
import { and, desc, eq, notInArray } from "drizzle-orm";

interface FindLiveVersionsParams {
  database: Database;
  organizationId: string;
  projectIds: readonly string[];
}

export const findLiveVersions = async (params: FindLiveVersionsParams) => {
  const rows = await params.database
    .selectDistinctOn([releaseProject.projectId], { version: release.version })
    .from(deploy)
    .innerJoin(releaseProject, eq(releaseProject.id, deploy.releaseProjectId))
    .innerJoin(release, eq(release.id, releaseProject.releaseId))
    .where(
      and(
        eq(release.organizationId, params.organizationId),
        notInArray(releaseProject.projectId, [...params.projectIds]),
        eq(deploy.environment, "production"),
      ),
    )
    .orderBy(releaseProject.projectId, desc(deploy.finishedAt), desc(deploy.id));

  return new Set(rows.map((row) => row.version));
};
