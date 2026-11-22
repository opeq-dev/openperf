import { and, eq, lt, ne, sql } from "drizzle-orm";

import { alertEvent, alertState, type Database } from "../../../platform/postgres";
import { IDLE_STATE_RETENTION_DAYS } from "./constants";

interface CleanAlertDataParams {
  database: Database;
  now?: Date;
  retentionDays: number;
}

export const cleanAlertData = async (params: CleanAlertDataParams) => {
  const now = params.now ?? new Date();

  const [events, states] = await Promise.all([
    params.database
      .delete(alertEvent)
      .where(lt(alertEvent.createdAt, new Date(now.getTime() - params.retentionDays * 86_400_000)))
      .returning({ id: alertEvent.id }),
    params.database
      .delete(alertState)
      .where(
        and(
          ne(alertState.subject, ""),
          eq(alertState.phase, "ok"),
          sql`greatest(${alertState.lastNotifiedAt}, ${alertState.lastEvaluatedAt}) < ${new Date(
            now.getTime() - IDLE_STATE_RETENTION_DAYS * 86_400_000,
          ).toISOString()}`,
        ),
      )
      .returning({ ruleId: alertState.ruleId }),
  ]);

  return { events: events.length, states: states.length };
};
