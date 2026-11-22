import { eq } from "drizzle-orm";

import { type Database, sourceMap } from "../../../platform/postgres";

export const hasSourceMaps = async (database: Database, projectId: string) => {
  const rows = await database
    .select({ id: sourceMap.id })
    .from(sourceMap)
    .where(eq(sourceMap.projectId, projectId))
    .limit(1);

  return rows.length > 0;
};
