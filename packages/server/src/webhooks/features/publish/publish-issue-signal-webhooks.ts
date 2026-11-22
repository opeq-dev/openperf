import type { WebhookEventType } from "@openperf/shared";
import { and, eq, exists, getTableColumns, inArray } from "drizzle-orm";
import type { PgBoss } from "pg-boss";
import { mapify } from "radashi";

import type { IssueSignal } from "../../../errors";
import { type Database, errorGroup, project, webhook } from "../../../platform/postgres";
import { buildSubscriptionFilter } from "../../libs/subscription/build-subscription-filter";
import { publishWebhookEvent } from "./publish-webhook-event";

const signalEventTypes = {
  new: "error.created",
  regressed: "error.regressed",
} as const satisfies Record<IssueSignal["kind"], WebhookEventType>;

interface PublishIssueSignalWebhooksParams {
  boss: Pick<PgBoss, "insert">;
  database: Database;
  signals: IssueSignal[];
}

export const publishIssueSignalWebhooks = async (params: PublishIssueSignalWebhooksParams) => {
  if (params.signals.length === 0) {
    return;
  }

  const groups = mapify(
    await params.database
      .select(getTableColumns(errorGroup))
      .from(errorGroup)
      .innerJoin(project, eq(project.id, errorGroup.projectId))
      .where(
        and(
          inArray(
            errorGroup.id,
            params.signals.map((signal) => signal.groupId),
          ),
          exists(
            params.database
              .select({ id: webhook.id })
              .from(webhook)
              .where(
                and(
                  eq(webhook.organizationId, project.organizationId),
                  buildSubscriptionFilter(Object.values(signalEventTypes)),
                ),
              ),
          ),
        ),
      ),
    (row) => row.id,
  );

  if (groups.size === 0) {
    return;
  }

  await params.database.transaction(async (transaction) => {
    for (const signal of params.signals) {
      const group = groups.get(signal.groupId);

      if (group) {
        await publishWebhookEvent({
          transaction,
          boss: params.boss,
          projectId: signal.projectId,
          type: signalEventTypes[signal.kind],
          dedupeKey: `${signal.kind}:${signal.groupId}:${signal.changedAt}`,
          data: {
            environments: signal.environments,
            group: {
              id: group.id,
              type: group.type,
              message: group.message,
              culprit: group.culprit,
              level: group.level,
              status: group.status,
              firstSeenAt: group.firstSeenAt.toISOString(),
            },
          },
        });
      }
    }
  });
};
