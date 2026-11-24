import { type Database, deploy, release, releaseProject } from "@openperf/server/postgres";
import { and, eq } from "drizzle-orm";

import { clearProjectReleases } from "./clear-project-releases";
import { MINUTE_MS, STAGING_LEAD_MS } from "./constants";
import { requireDefined } from "./require-defined";
import type { ScenarioRelease } from "./types";

interface SeedReleasesParams {
  database: Database;
  organizationId: string;
  projectId: string;
  releases: readonly ScenarioRelease[];
}

export const seedReleases = async (params: SeedReleasesParams) => {
  await clearProjectReleases({ database: params.database, projectId: params.projectId });

  await Promise.all(
    params.releases.map((item) =>
      params.database.transaction(async (transaction) => {
        const createdAt = new Date(item.deployedAt.getTime() - 20 * MINUTE_MS);

        await transaction
          .insert(release)
          .values({
            organizationId: params.organizationId,
            version: item.releaseVersion,
            releasedAt: item.deployedAt,
            createdAt,
          })
          .onConflictDoNothing({ target: [release.organizationId, release.version] });

        const owner = requireDefined(
          (
            await transaction
              .select({ id: release.id })
              .from(release)
              .where(
                and(
                  eq(release.organizationId, params.organizationId),
                  eq(release.version, item.releaseVersion),
                ),
              )
              .limit(1)
          )[0],
          `Release ${item.releaseVersion} was not created`,
        );

        const component = requireDefined(
          (
            await transaction
              .insert(releaseProject)
              .values({
                releaseId: owner.id,
                projectId: params.projectId,
                version: item.version,
                ref: `v${item.version}`,
                createdAt,
              })
              .returning({ id: releaseProject.id })
          )[0],
          `Release ${item.releaseVersion} was not linked to the project`,
        );

        await transaction.insert(deploy).values([
          {
            releaseProjectId: component.id,
            environment: "staging",
            startedAt: new Date(item.deployedAt.getTime() - 18 * MINUTE_MS),
            finishedAt: new Date(item.deployedAt.getTime() - STAGING_LEAD_MS),
          },
          {
            releaseProjectId: component.id,
            environment: "production",
            startedAt: new Date(item.deployedAt.getTime() - 4 * MINUTE_MS),
            finishedAt: item.deployedAt,
          },
        ]);
      }),
    ),
  );

  return params.releases.length;
};
