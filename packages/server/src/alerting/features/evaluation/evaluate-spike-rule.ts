import { and, eq, inArray } from "drizzle-orm";
import type { PgBoss } from "pg-boss";
import { map, mapify, sift, unique } from "radashi";

import type { ClickhouseConnection } from "../../../platform/clickhouse";
import { alertState, type Database, errorGroup } from "../../../platform/postgres";
import { alertGroupColumns, createAlertEvent } from "../../libs/rules";
import type { AlertRuleEntry } from "../../types";
import { getSpikeTransitions } from "./get-spike-transitions";
import { readSpikeGroups } from "./read-spike-groups";
import { saveAlertState } from "./save-alert-state";

interface EvaluateSpikeRuleParams {
  boss: Pick<PgBoss, "insert">;
  clickhouse: ClickhouseConnection;
  database: Database;
  entry: AlertRuleEntry;
  now: Date;
}

export const evaluateSpikeRule = async (params: EvaluateSpikeRuleParams) => {
  const spikes = await readSpikeGroups({
    clickhouse: params.clickhouse,
    rule: params.entry.rule,
    firing: (
      await params.database
        .select({ subject: alertState.subject })
        .from(alertState)
        .where(and(eq(alertState.ruleId, params.entry.rule.id), eq(alertState.phase, "firing")))
    ).map((state) => state.subject),
    ignored: (
      await params.database
        .select({ fingerprint: errorGroup.fingerprint })
        .from(errorGroup)
        .where(
          and(
            eq(errorGroup.projectId, params.entry.rule.projectId),
            eq(errorGroup.status, "ignored"),
          ),
        )
    ).map((group) => group.fingerprint),
    now: params.now,
  });

  return params.database.transaction(async (transaction) => {
    const states = mapify(
      await transaction
        .select()
        .from(alertState)
        .where(eq(alertState.ruleId, params.entry.rule.id))
        .for("update"),
      (state) => state.subject,
    );

    const subjects = unique([
      ...spikes.keys(),
      ...[...states.values()]
        .filter((state) => state.phase === "firing")
        .map((state) => state.subject),
    ]);

    const groups = mapify(
      subjects.length === 0
        ? []
        : await transaction
            .select({ ...alertGroupColumns, fingerprint: errorGroup.fingerprint })
            .from(errorGroup)
            .where(
              and(
                eq(errorGroup.projectId, params.entry.rule.projectId),
                inArray(errorGroup.fingerprint, subjects),
              ),
            ),
      (group) => group.fingerprint,
    );

    const created = await map(
      getSpikeTransitions({
        subjects,
        states,
        hits: new Map(
          [...spikes].filter(
            ([fingerprint]) => (groups.get(fingerprint)?.status ?? "ignored") !== "ignored",
          ),
        ),
        rule: params.entry.rule,
        now: params.now,
      }),
      async (transition) => {
        await saveAlertState({
          transaction,
          ruleId: params.entry.rule.id,
          subject: transition.subject,
          state: transition,
          value: transition.value,
          now: params.now,
        });

        if (!transition.event) {
          return null;
        }

        const type = transition.event === "firing" ? "spike" : "resolved";

        return createAlertEvent({
          boss: params.boss,
          transaction,
          entry: params.entry,
          type,
          subject: transition.subject,
          now: params.now,
          dedupeKey: `${type}:${params.entry.rule.id}:${transition.subject}:${(
            transition.firingSince ??
            states.get(transition.subject)?.firingSince ??
            params.now
          ).toISOString()}`,
          value: transition.value,
          group: groups.get(transition.subject),
        });
      },
    );

    return sift(created).length;
  });
};
