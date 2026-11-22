import type { PgBoss } from "pg-boss";

import type { Database } from "../../../platform/postgres";
import { createAlertEvent } from "../../libs/rules";
import { claimRegressionCooldown } from "./claim-regression-cooldown";
import type { SignalGroup, SignalMatch } from "./types";

interface CreateSignalEventParams {
  boss: Pick<PgBoss, "insert">;
  database: Database;
  group: SignalGroup | undefined;
  match: SignalMatch;
  now: Date;
}

export const createSignalEvent = (params: CreateSignalEventParams) =>
  params.database.transaction(async (transaction) => {
    if (
      params.match.signal.kind === "regressed" &&
      !(await claimRegressionCooldown({
        transaction,
        rule: params.match.entry.rule,
        fingerprint: params.match.signal.fingerprint,
        now: params.now,
      }))
    ) {
      return null;
    }

    return createAlertEvent({
      boss: params.boss,
      transaction,
      entry: params.match.entry,
      type: params.match.signal.kind,
      subject: params.match.signal.fingerprint,
      now: params.now,
      dedupeKey:
        params.match.signal.kind === "new"
          ? `new:${params.match.entry.rule.id}:${params.match.signal.groupId}`
          : `regressed:${params.match.entry.rule.id}:${params.match.signal.groupId}:${params.match.signal.changedAt}`,
      value: null,
      environments: params.match.signal.environments,
      group: params.group,
    });
  });
