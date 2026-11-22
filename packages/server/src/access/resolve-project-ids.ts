import { and, eq, inArray } from "drizzle-orm";
import { diff, unique } from "radashi";

import { type Database, project } from "../platform/postgres";

interface ResolveProjectIdsParams {
  database: Database;
  organizationId: string;
  requestedProjectIds?: readonly string[] | undefined;
}

export const resolveProjectIds = async ({
  database,
  organizationId,
  requestedProjectIds,
}: ResolveProjectIdsParams): Promise<null | string[]> => {
  const projectIds = (
    await database
      .select({ id: project.id })
      .from(project)
      .where(
        and(
          eq(project.organizationId, organizationId),
          requestedProjectIds?.length ? inArray(project.id, [...requestedProjectIds]) : undefined,
        ),
      )
  ).map((row) => row.id);

  return requestedProjectIds && diff(unique([...requestedProjectIds]), projectIds).length > 0
    ? null
    : projectIds;
};
