import { type Database, release, releaseProject } from "@openperf/server/postgres";
import { and, eq, inArray, notExists } from "drizzle-orm";

interface ClearProjectReleasesParams {
  database: Database;
  projectId: string;
}

export const clearProjectReleases = (params: ClearProjectReleasesParams) =>
  params.database.transaction(async (transaction) => {
    const removed = await transaction
      .delete(releaseProject)
      .where(eq(releaseProject.projectId, params.projectId))
      .returning({ releaseId: releaseProject.releaseId });

    if (removed.length === 0) {
      return;
    }

    await transaction.delete(release).where(
      and(
        inArray(
          release.id,
          removed.map((row) => row.releaseId),
        ),
        notExists(
          transaction
            .select({ id: releaseProject.id })
            .from(releaseProject)
            .where(eq(releaseProject.releaseId, release.id)),
        ),
      ),
    );
  });
