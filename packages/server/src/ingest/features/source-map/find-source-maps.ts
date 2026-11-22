import { and, eq, inArray } from "drizzle-orm";

import { type Database, sourceMap } from "../../../platform/postgres";
import type { FindSourceMapsParams, SourceMapRow } from "./types";

export const findSourceMaps = (
  database: Database,
  params: FindSourceMapsParams,
): Promise<SourceMapRow[]> =>
  database
    .select({ file: sourceMap.file, storageKey: sourceMap.storageKey })
    .from(sourceMap)
    .where(
      and(
        eq(sourceMap.projectId, params.projectId),
        eq(sourceMap.version, params.version),
        inArray(sourceMap.file, [...params.files]),
      ),
    );
