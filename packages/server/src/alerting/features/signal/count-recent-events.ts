import { and, count, gte, inArray } from "drizzle-orm";
import { mapify } from "radashi";

import { alertEvent, type Database } from "../../../platform/postgres";

interface CountRecentEventsParams {
  database: Database;
  ruleIds: string[];
  since: Date;
}

export const countRecentEvents = async (params: CountRecentEventsParams) => {
  const rows = await params.database
    .select({ ruleId: alertEvent.ruleId, events: count() })
    .from(alertEvent)
    .where(
      and(
        inArray(alertEvent.ruleId, params.ruleIds),
        inArray(alertEvent.type, ["new", "regressed"]),
        gte(alertEvent.createdAt, params.since),
      ),
    )
    .groupBy(alertEvent.ruleId);

  return mapify(
    rows,
    (row) => row.ruleId,
    (row) => row.events,
  );
};
