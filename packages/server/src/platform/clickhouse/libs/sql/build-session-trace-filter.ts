import { buildTimeBetween } from "./build-time-between";
import type { Predicate } from "./types";

interface BuildSessionTraceFilterParams {
  projectIds: readonly string[];
  sessionId: string;
}

export const buildSessionTraceFilter = ({
  projectIds,
  sessionId,
}: BuildSessionTraceFilterParams): Predicate => ({
  sql: `trace_id IN (SELECT trace_id FROM spans
    WHERE project_id IN {sessionProjectIds:Array(String)}
      AND ${buildTimeBetween("start_time").sql}
      AND session_id = {sessionId:String} AND trace_id != '')`,
  parameters: { sessionId, sessionProjectIds: projectIds },
});
