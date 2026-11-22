import { and, eq, sql } from "drizzle-orm";
import { fromDrizzle, type PgBoss } from "pg-boss";

import {
  alertEvent,
  type AlertEventType,
  type AlertProvider,
  alertProviders,
  alertRuleIntegration,
  alertRuleSubscriber,
  type AlertSnapshotGroup,
  type DatabaseTransaction,
  integration,
  member,
  notificationDelivery,
  user,
} from "../../../platform/postgres";
import type { AlertRuleEntry, DeliverJob } from "../../types";
import { alertQueues } from "../queue";
import { publishAlertWebhook } from "./publish-alert-webhook";

interface CreateAlertEventParams {
  boss: Pick<PgBoss, "insert">;
  dedupeKey: string;
  entry: AlertRuleEntry;
  environments?: string[];
  group?: AlertSnapshotGroup | undefined;
  now: Date;
  subject: string;
  transaction: DatabaseTransaction;
  type: AlertEventType;
  value: null | number;
}

export const createAlertEvent = async (params: CreateAlertEventParams) => {
  const [created] = await params.transaction
    .insert(alertEvent)
    .values({
      organizationId: params.entry.rule.organizationId,
      projectId: params.entry.rule.projectId,
      ruleId: params.entry.rule.id,
      type: params.type,
      subject: params.subject,
      dedupeKey: params.dedupeKey,
      createdAt: params.now,
      snapshot: {
        ruleName: params.entry.rule.name,
        kind: params.entry.rule.kind,
        projectId: params.entry.rule.projectId,
        projectName: params.entry.projectName,
        environments: params.environments ?? params.entry.rule.environments,
        value: params.value,
        threshold: params.entry.rule.threshold,
        comparison: params.entry.rule.comparison,
        windowMinutes: params.entry.rule.windowMinutes,
        group: params.group
          ? {
              id: params.group.id,
              type: params.group.type,
              message: params.group.message,
              culprit: params.group.culprit,
              level: params.group.level,
            }
          : null,
      },
    })
    .onConflictDoNothing({ target: alertEvent.dedupeKey })
    .returning({ id: alertEvent.id });

  if (!created) {
    return null;
  }

  if (params.type !== "test") {
    await publishAlertWebhook({
      transaction: params.transaction,
      boss: params.boss,
      entry: params.entry,
      type: params.type,
      eventId: created.id,
      environments: params.environments ?? params.entry.rule.environments,
      value: params.value,
      group: params.group ?? null,
      now: params.now,
    });
  }

  const integrations = await params.transaction
    .select({ id: integration.id, provider: integration.provider })
    .from(alertRuleIntegration)
    .innerJoin(integration, eq(integration.id, alertRuleIntegration.integrationId))
    .where(eq(alertRuleIntegration.ruleId, params.entry.rule.id));

  const subscribers = await params.transaction
    .select({ id: user.id })
    .from(alertRuleSubscriber)
    .innerJoin(user, eq(user.id, alertRuleSubscriber.userId))
    .innerJoin(
      member,
      and(eq(member.userId, user.id), eq(member.organizationId, params.entry.rule.organizationId)),
    )
    .where(
      and(eq(alertRuleSubscriber.ruleId, params.entry.rule.id), eq(user.alertEmailEnabled, true)),
    );

  const values = [
    ...integrations
      .filter((linked): linked is { id: string; provider: AlertProvider } =>
        alertProviders.some((provider) => provider === linked.provider),
      )
      .map((linked) => ({
        eventId: created.id,
        channel: linked.provider,
        integrationId: linked.id,
        createdAt: params.now,
        updatedAt: params.now,
      })),
    ...subscribers.map((subscriber) => ({
      eventId: created.id,
      channel: "email" as const,
      userId: subscriber.id,
      createdAt: params.now,
      updatedAt: params.now,
    })),
  ];

  if (values.length === 0) {
    return created.id;
  }

  const deliveries = await params.transaction
    .insert(notificationDelivery)
    .values(values)
    .returning({ id: notificationDelivery.id });

  await params.boss.insert(
    alertQueues.deliver,
    deliveries.map((delivery) => ({ data: { deliveryId: delivery.id } satisfies DeliverJob })),
    { db: fromDrizzle(params.transaction, sql) },
  );

  return created.id;
};
