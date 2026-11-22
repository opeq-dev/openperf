import { and, eq, inArray } from "drizzle-orm";

import { TelemetryError } from "../../../platform/clickhouse";
import { type Database, errorGroup } from "../../../platform/postgres";
import { errorGroupIdSchema } from "./error-group-id-schema";
import { type ErrorGroupTriage } from "./error-group-triage-schema";
import { toErrorGroupTriage } from "./to-error-group-triage";

interface FindErrorGroupParams {
  database: Database;
  id: string;
  projectIds: readonly string[];
}

export const findErrorGroup = async ({
  database,
  projectIds,
  id,
}: FindErrorGroupParams): Promise<ErrorGroupTriage> => {
  const rows =
    projectIds.length > 0
      ? await database
          .select()
          .from(errorGroup)
          .where(
            and(
              inArray(errorGroup.projectId, [...projectIds]),
              eq(errorGroup.id, errorGroupIdSchema.parse(id)),
            ),
          )
          .limit(1)
      : [];

  const row = rows[0];

  if (!row) {
    throw new TelemetryError("not_found", "ERROR_GROUP_NOT_FOUND", "Error group not found");
  }

  return toErrorGroupTriage(row);
};
