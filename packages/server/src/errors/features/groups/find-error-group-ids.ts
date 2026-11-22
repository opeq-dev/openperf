import { and, inArray } from "drizzle-orm";
import { mapify, unique } from "radashi";

import { type Database, errorGroup } from "../../../platform/postgres";
import { getGroupKey } from "../grouping";

interface FindErrorGroupIdsParams {
  database: Database;
  fingerprints: readonly string[];
  projectIds: readonly string[];
}

export const findErrorGroupIds = async ({
  database,
  projectIds,
  fingerprints,
}: FindErrorGroupIdsParams): Promise<Map<string, string>> => {
  if (projectIds.length === 0 || fingerprints.length === 0) {
    return new Map();
  }

  const rows = await database
    .select({
      id: errorGroup.id,
      projectId: errorGroup.projectId,
      fingerprint: errorGroup.fingerprint,
    })
    .from(errorGroup)
    .where(
      and(
        inArray(errorGroup.projectId, [...projectIds]),
        inArray(errorGroup.fingerprint, unique(fingerprints)),
      ),
    );

  return mapify(
    rows,
    (row) => getGroupKey(row.projectId, row.fingerprint),
    (row) => row.id,
  );
};
