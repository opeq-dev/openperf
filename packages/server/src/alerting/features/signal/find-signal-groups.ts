import { inArray } from "drizzle-orm";
import { mapify } from "radashi";

import { type Database, errorGroup } from "../../../platform/postgres";
import { alertGroupColumns } from "../../libs/rules";

export const findSignalGroups = async (database: Database, groupIds: string[]) =>
  mapify(
    await database
      .select(alertGroupColumns)
      .from(errorGroup)
      .where(inArray(errorGroup.id, groupIds)),
    (group) => group.id,
  );
