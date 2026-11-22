import { asc, inArray } from "drizzle-orm";

import { type Database, releaseProject } from "../../../platform/postgres";

interface ListReleaseProjectsParams {
  database: Database;
  releaseIds: readonly string[];
}

export const listReleaseProjects = async ({ database, releaseIds }: ListReleaseProjectsParams) =>
  releaseIds.length === 0
    ? []
    : database
        .select()
        .from(releaseProject)
        .where(inArray(releaseProject.releaseId, [...releaseIds]))
        .orderBy(asc(releaseProject.createdAt), asc(releaseProject.id));
