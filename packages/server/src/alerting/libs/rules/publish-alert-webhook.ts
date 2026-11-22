import type { PgBoss } from "pg-boss";

import type {
  AlertEventType,
  AlertSnapshotGroup,
  DatabaseTransaction,
} from "../../../platform/postgres";
import { publishWebhookEvent } from "../../../webhooks";
import type { AlertRuleEntry } from "../../types";

interface PublishAlertWebhookParams {
  boss: Pick<PgBoss, "insert">;
  entry: AlertRuleEntry;
  environments: string[];
  eventId: string;
  group: AlertSnapshotGroup | null;
  now: Date;
  transaction: DatabaseTransaction;
  type: Exclude<AlertEventType, "test">;
  value: null | number;
}

export const publishAlertWebhook = (params: PublishAlertWebhookParams) =>
  publishWebhookEvent({
    transaction: params.transaction,
    boss: params.boss,
    projectId: params.entry.rule.projectId,
    type: params.type === "resolved" ? "alert.resolved" : "alert.firing",
    dedupeKey: `alert:${params.eventId}`,
    now: params.now,
    data: {
      event: { id: params.eventId, type: params.type },
      rule: {
        id: params.entry.rule.id,
        name: params.entry.rule.name,
        kind: params.entry.rule.kind,
        comparison: params.entry.rule.comparison,
        threshold: params.entry.rule.threshold,
        windowMinutes: params.entry.rule.windowMinutes,
      },
      environments: params.environments,
      value: params.value,
      group: params.group,
    },
  });
