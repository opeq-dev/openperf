import { and, eq } from "drizzle-orm";

import { type Database, release } from "../../../platform/postgres";

interface FindReleaseParams {
  database: Database;
  id: string;
  organizationId: string;
}

export const findRelease = async ({ database, id, organizationId }: FindReleaseParams) => {
  const [row] = await database
    .select()
    .from(release)
    .where(and(eq(release.organizationId, organizationId), eq(release.id, id)))
    .limit(1);

  return row ?? null;
};
