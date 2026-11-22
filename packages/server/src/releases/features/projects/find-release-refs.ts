import { and, eq, inArray, or } from "drizzle-orm";

import type { ReleaseRef } from "../../../platform/clickhouse";
import { type Database, release, releaseProject } from "../../../platform/postgres";

interface FindReleaseRefsParams {
  database: Database;
  projectIds: readonly string[];
  versions?: readonly string[] | undefined;
}

export const findReleaseRefs = async ({
  database,
  projectIds,
  versions,
}: FindReleaseRefsParams): Promise<ReleaseRef[] | undefined> => {
  if (!versions?.length) {
    return undefined;
  }

  if (projectIds.length === 0) {
    return [];
  }

  return database
    .select({ projectId: releaseProject.projectId, version: releaseProject.version })
    .from(releaseProject)
    .innerJoin(release, eq(release.id, releaseProject.releaseId))
    .where(
      and(
        inArray(releaseProject.projectId, [...projectIds]),
        or(inArray(release.version, [...versions]), inArray(releaseProject.version, [...versions])),
      ),
    );
};
