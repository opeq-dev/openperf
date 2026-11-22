import type { ErrorGroupStatus } from "@openperf/shared";
import { and, inArray, sql } from "drizzle-orm";
import { unique } from "radashi";

import { type AuditContext, recordAuditEvents } from "../../../audit";
import type { ClickhouseConnection, ReadCache } from "../../../platform/clickhouse";
import { logger } from "../../../platform/logging";
import { type Database, errorGroup } from "../../../platform/postgres";
import { toErrorGroupCacheTags } from "../../libs/cache";
import { writeErrorGroups } from "../grouping";
import type { ErrorGroupTriage } from "./error-group-triage-schema";
import { toErrorGroupTriage } from "./to-error-group-triage";

const log = logger.child({ module: "error-group-status" });

interface UpdateErrorGroupStatusParams {
  audit: AuditContext;
  cache: Pick<ReadCache, "invalidate">;
  clickhouse: Pick<ClickhouseConnection, "insert">;
  database: Database;
  ids: readonly string[];
  now?: Date;
  projectIds: readonly string[];
  status: ErrorGroupStatus;
}

export const updateErrorGroupStatus = async ({
  audit,
  cache,
  clickhouse,
  database,
  ids,
  now = new Date(),
  projectIds,
  status,
}: UpdateErrorGroupStatusParams): Promise<ErrorGroupTriage[]> => {
  if (projectIds.length === 0 || ids.length === 0) {
    return [];
  }

  const scope = and(
    inArray(errorGroup.projectId, [...projectIds]),
    inArray(errorGroup.id, [...ids]),
  );
  const { previous, rows } = await database.transaction(async (transaction) => {
    const locked = await transaction
      .select({ id: errorGroup.id, status: errorGroup.status })
      .from(errorGroup)
      .where(scope)
      .for("update");

    return {
      previous: new Map(locked.map((row) => [row.id, row.status])),
      rows: await transaction
        .update(errorGroup)
        .set({
          status,
          statusChangedAt: now,
          statusChangedBy: audit.actor.type === "user" ? audit.actor.id : null,
          revision: sql`${errorGroup.revision} + 1`,
        })
        .where(scope)
        .returning(),
    };
  });

  await writeErrorGroups({ connection: clickhouse, groups: rows }).catch((error: unknown) => {
    log.error({ count: rows.length, err: error }, "Failed to write error groups to ClickHouse");
  });
  await cache.invalidate(toErrorGroupCacheTags(unique(rows.map((row) => row.projectId))));
  await recordAuditEvents({
    clickhouse,
    confirm: true,
    context: audit,
    occurredAt: now,
    events: rows
      .filter((row) => previous.get(row.id) !== row.status)
      .map((row) => ({
        action: "error_group.status_changed" as const,
        projectId: row.projectId,
        target: {
          type: "error_group",
          id: row.id,
          label: `${row.type}: ${row.message}`.slice(0, 200),
        },
        details: { before: { status: previous.get(row.id) }, after: { status: row.status } },
      })),
  });

  return rows.map((row) => toErrorGroupTriage(row));
};
