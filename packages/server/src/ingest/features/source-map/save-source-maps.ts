import { and, eq, inArray, sql } from "drizzle-orm";

import { type Database, sourceMap } from "../../../platform/postgres";
import type { PreparedSourceMap } from "./types";

interface SaveSourceMapsParams {
  database: Database;
  prepared: readonly PreparedSourceMap[];
  projectId: string;
  version: string;
}

export const saveSourceMaps = ({ database, prepared, projectId, version }: SaveSourceMapsParams) =>
  database.transaction(async (transaction) => {
    const replaced = await transaction
      .select({ storageKey: sourceMap.storageKey })
      .from(sourceMap)
      .where(
        and(
          eq(sourceMap.projectId, projectId),
          eq(sourceMap.version, version),
          inArray(
            sourceMap.file,
            prepared.map((item) => item.file),
          ),
        ),
      )
      .for("update");

    const rows = await transaction
      .insert(sourceMap)
      .values(prepared.map((item) => ({ ...item, projectId, version })))
      .onConflictDoUpdate({
        target: [sourceMap.projectId, sourceMap.version, sourceMap.file],
        set: {
          storageKey: sql`excluded.storage_key`,
          size: sql`excluded.size`,
          sha256: sql`excluded.sha256`,
          createdAt: new Date(),
        },
      })
      .returning();

    return { rows, replaced: replaced.map((item) => item.storageKey) };
  });
