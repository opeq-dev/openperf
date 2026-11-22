import { and, eq, inArray, sql } from "drizzle-orm";
import { mapify, unique } from "radashi";

import {
  buildTextArray,
  type Database,
  type DatabaseTransaction,
  errorGroup,
  project,
} from "../../../platform/postgres";
import type { ErrorObservation, IssueSignal, MergedGroup, PublishIssueSignals } from "../../types";
import { getGroupKey } from "./get-group-key";
import { mergeObservations } from "./merge-observations";

const buildBatch = (groups: readonly MergedGroup[]) =>
  sql`unnest(
    ${buildTextArray(groups.map((group) => group.oldest.projectId))},
    ${buildTextArray(groups.map((group) => group.oldest.fingerprint))},
    ${buildTextArray(groups.map((group) => group.lastSeen))}::timestamptz[]
  ) AS batch(project_id, fingerprint, last_seen)`;

const keyRows = (rows: readonly (typeof errorGroup.$inferSelect)[]) =>
  mapify(rows, (row) => getGroupKey(row.projectId, row.fingerprint));

const filterLiveProjects = async (
  transaction: DatabaseTransaction,
  groups: readonly MergedGroup[],
) => {
  const live = new Set(
    (
      await transaction
        .select({ id: project.id })
        .from(project)
        .where(inArray(project.id, unique(groups.map((group) => group.oldest.projectId))))
        .orderBy(project.id)
        .for("key share")
    ).map((row) => row.id),
  );

  return groups.filter((group) => live.has(group.oldest.projectId));
};

interface ObserveErrorGroupsParams {
  database: Database;
  observations: readonly ErrorObservation[];
  publishSignals?: PublishIssueSignals;
}

export const observeErrorGroups = async (
  params: ObserveErrorGroupsParams,
): Promise<Map<string, typeof errorGroup.$inferSelect>> => {
  const observed = mergeObservations(params.observations);

  if (observed.length === 0) {
    return new Map();
  }

  return params.database.transaction(
    async (transaction) => {
      const merged = await filterLiveProjects(transaction, observed);

      if (merged.length === 0) {
        return new Map();
      }

      const inserted = keyRows(
        await transaction
          .insert(errorGroup)
          .values(
            merged.map((group) => ({
              projectId: group.oldest.projectId,
              fingerprint: group.oldest.fingerprint,
              type: group.oldest.type,
              message: group.oldest.message,
              culprit: group.oldest.culprit,
              level: group.oldest.level,
              platform: group.oldest.platform,
              handled: group.oldest.handled,
              status: "unresolved" as const,
              firstSeenAt: new Date(group.oldest.timestamp),
            })),
          )
          .onConflictDoNothing({ target: [errorGroup.projectId, errorGroup.fingerprint] })
          .returning(),
      );

      const existing = merged.filter((group) => !inserted.has(group.key));

      const regressed = keyRows(
        existing.length === 0
          ? []
          : await transaction
              .update(errorGroup)
              .set({
                status: "regressed",
                statusChangedAt: sql`now()`,
                revision: sql`${errorGroup.revision} + 1`,
              })
              .where(
                and(
                  eq(errorGroup.status, "resolved"),
                  sql`${errorGroup.id} IN (
                  SELECT locked.id FROM ${errorGroup} AS locked, ${buildBatch(existing)}
                  WHERE locked.project_id = batch.project_id
                    AND locked.fingerprint = batch.fingerprint
                    AND locked.status = 'resolved'
                    AND batch.last_seen > locked.status_changed_at
                  ORDER BY locked.id
                  FOR UPDATE OF locked
                )`,
                ),
              )
              .returning(),
      );

      const unchanged = existing.filter((group) => !regressed.has(group.key));

      const current = keyRows(
        unchanged.length === 0
          ? []
          : await transaction
              .select()
              .from(errorGroup)
              .where(
                sql`(${errorGroup.projectId}, ${errorGroup.fingerprint}) IN (SELECT batch.project_id, batch.fingerprint FROM ${buildBatch(unchanged)})`,
              ),
      );

      const signals = [
        ...[...inserted.values()].map((row) => ({ row, kind: "new" as const })),
        ...[...regressed.values()].map((row) => ({ row, kind: "regressed" as const })),
      ];

      if (params.publishSignals && signals.length > 0) {
        const environments = mapify(
          merged,
          (group) => group.key,
          (group) => [...group.environments],
        );

        await params.publishSignals(
          transaction,
          signals.map((signal): IssueSignal => ({
            kind: signal.kind,
            projectId: signal.row.projectId,
            groupId: signal.row.id,
            fingerprint: signal.row.fingerprint,
            environments:
              environments.get(getGroupKey(signal.row.projectId, signal.row.fingerprint)) ?? [],
            changedAt: signal.row.statusChangedAt.toISOString(),
          })),
        );
      }

      return new Map([...inserted, ...regressed, ...current]);
    },
    { isolationLevel: "read committed" },
  );
};
