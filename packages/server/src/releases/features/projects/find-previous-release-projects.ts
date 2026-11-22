import { and, desc, eq, sql } from "drizzle-orm";
import { alias, unionAll } from "drizzle-orm/pg-core";
import { mapify } from "radashi";

import { type Database, releaseProject } from "../../../platform/postgres";
import type { ReleaseProjectRow } from "../../types";

interface FindPreviousReleaseProjectsParams {
  components: readonly ReleaseProjectRow[];
  database: Database;
}

export const findPreviousReleaseProjects = async ({
  database,
  components,
}: FindPreviousReleaseProjectsParams): Promise<Map<string, null | ReleaseProjectRow>> => {
  if (components.length === 0) {
    return new Map();
  }

  const current = alias(releaseProject, "current");

  const [first, second, ...rest] = components.map((component) =>
    database
      .select({
        componentId: sql<string>`${component.id}::text`.as("component_id"),
        row: releaseProject,
      })
      .from(releaseProject)
      .where(
        and(
          eq(releaseProject.projectId, component.projectId),
          sql`(${releaseProject.createdAt}, ${releaseProject.id}) < (${database
            .select({ createdAt: current.createdAt, id: current.id })
            .from(current)
            .where(eq(current.id, component.id))})`,
        ),
      )
      .orderBy(desc(releaseProject.createdAt), desc(releaseProject.id))
      .limit(1),
  );

  const rows = first ? await (second ? unionAll(first, second, ...rest) : first) : [];

  const previousOf = mapify(
    rows,
    (item) => item.componentId,
    (item) => item.row,
  );

  return mapify(
    components,
    (component) => component.id,
    (component) => previousOf.get(component.id) ?? null,
  );
};
