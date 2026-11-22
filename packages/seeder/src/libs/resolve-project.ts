import { type Database, project } from "@openperf/server/postgres";
import { eq, or } from "drizzle-orm";

interface ResolveProjectParams {
  database: Database;
  reference: string;
}

export const resolveProject = async (params: ResolveProjectParams) => {
  const rows = await params.database
    .select()
    .from(project)
    .where(or(eq(project.id, params.reference), eq(project.slug, params.reference)));

  const row = rows[0];

  if (!row) {
    throw new Error(`Project "${params.reference}" not found`);
  }

  if (rows.length > 1) {
    throw new Error(
      `Slug "${params.reference}" matches ${rows.length} projects; pass the project id`,
    );
  }

  return row;
};
