import { and, count as countRows, desc, eq, exists, gte, inArray, lte, sql } from "drizzle-orm";

import {
  buildContainsPattern,
  type Database,
  deploy,
  release,
  releaseProject,
} from "../../../platform/postgres";
import type { ReleaseListFilter } from "../../types";

interface ListReleasesParams {
  database: Database;
  filter: ReleaseListFilter;
  organizationId: string;
}

export const listReleases = async ({ database, organizationId, filter }: ListReleasesParams) => {
  const where = and(
    eq(release.organizationId, organizationId),
    gte(release.createdAt, new Date(filter.from)),
    lte(release.createdAt, new Date(filter.to)),
    filter.version
      ? sql`${release.version} ILIKE ${buildContainsPattern(filter.version)}`
      : undefined,
    filter.projectIds?.length
      ? exists(
          database
            .select({ id: releaseProject.id })
            .from(releaseProject)
            .where(
              and(
                eq(releaseProject.releaseId, release.id),
                inArray(releaseProject.projectId, [...filter.projectIds]),
              ),
            ),
        )
      : undefined,
    filter.environment?.length
      ? exists(
          database
            .select({ id: deploy.id })
            .from(deploy)
            .innerJoin(releaseProject, eq(releaseProject.id, deploy.releaseProjectId))
            .where(
              and(
                eq(releaseProject.releaseId, release.id),
                inArray(deploy.environment, [...filter.environment]),
              ),
            ),
        )
      : undefined,
  );

  const [rows, totals] = await Promise.all([
    database
      .select()
      .from(release)
      .where(where)
      .orderBy(desc(release.createdAt), desc(release.id))
      .limit(filter.limit)
      .offset(filter.offset),
    database.select({ total: countRows() }).from(release).where(where),
  ]);

  return { rows, total: totals[0]?.total ?? 0 };
};
