import { and, eq, isNull } from "drizzle-orm";

import { type Database, project } from "../../../platform/postgres";
import type { ProjectKeyResolution } from "./project-key-resolution";

export const resolveProjectKey = async (
  database: Database,
  dsn: string,
): Promise<null | ProjectKeyResolution> => {
  if (!dsn) {
    return null;
  }

  const rows = await database
    .select({
      id: project.id,
      allowedOrigins: project.allowedOrigins,
      filteredQueryParams: project.filteredQueryParams,
      inboundFilters: project.inboundFilters,
    })
    .from(project)
    .where(and(eq(project.dsn, dsn), isNull(project.demo)))
    .limit(1);

  const found = rows[0];

  if (!found) {
    return null;
  }

  return {
    projectId: found.id,
    allowedOrigins: found.allowedOrigins,
    filteredQueryParams: found.filteredQueryParams,
    inboundFilters: found.inboundFilters,
  };
};
