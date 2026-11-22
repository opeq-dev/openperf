import type { PgBoss } from "pg-boss";
import { unique } from "radashi";

import type { IssueSignal } from "../../../errors";
import type { Database } from "../../../platform/postgres";
import { MAX_ISSUE_EVENTS_PER_HOUR } from "./constants";
import { countRecentEvents } from "./count-recent-events";
import { createSignalEvent } from "./create-signal-event";
import { findSignalGroups } from "./find-signal-groups";
import { findSignalRules } from "./find-signal-rules";
import { matchIssueSignals } from "./match-issue-signals";

interface HandleIssueSignalsParams {
  boss: Pick<PgBoss, "insert">;
  database: Database;
  now?: Date;
  signals: IssueSignal[];
}

export const handleIssueSignals = async (params: HandleIssueSignalsParams) => {
  const now = params.now ?? new Date();

  if (params.signals.length === 0) {
    return 0;
  }

  const rules = await findSignalRules({
    database: params.database,
    projectIds: unique(params.signals.map((signal) => signal.projectId)),
    now,
  });

  if (rules.length === 0) {
    return 0;
  }

  const groups = await findSignalGroups(
    params.database,
    params.signals.map((signal) => signal.groupId),
  );

  const matches = matchIssueSignals({ rules, signals: params.signals, groups });

  if (matches.length === 0) {
    return 0;
  }

  const recent = await countRecentEvents({
    database: params.database,
    ruleIds: unique(matches.map((match) => match.entry.rule.id)),
    since: new Date(now.getTime() - 3_600_000),
  });

  let created = 0;

  for (const match of matches) {
    const ruleId = match.entry.rule.id;

    if ((recent.get(ruleId) ?? 0) >= MAX_ISSUE_EVENTS_PER_HOUR) {
      continue;
    }

    const eventId = await createSignalEvent({
      database: params.database,
      boss: params.boss,
      match,
      group: groups.get(match.signal.groupId),
      now,
    });

    if (eventId) {
      created += 1;
      recent.set(ruleId, (recent.get(ruleId) ?? 0) + 1);
    }
  }

  return created;
};
