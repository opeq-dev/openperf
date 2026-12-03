import type { WebhookEventType } from "@openperf/shared";
import { and, eq, isNull } from "drizzle-orm";
import type { PgBoss } from "pg-boss";
import { ulid } from "ulid";

import {
  type DatabaseTransaction,
  organization,
  project,
  webhook,
  type WebhookEventDataMap,
} from "../../../platform/postgres";
import { buildSubscriptionFilter } from "../../libs/subscription/build-subscription-filter";
import { insertWebhookDeliveries } from "./insert-webhook-deliveries";

interface PublishWebhookEventParams<Type extends WebhookEventType> {
  boss: Pick<PgBoss, "insert">;
  data: WebhookEventDataMap[Type];
  dedupeKey: string;
  now?: Date | undefined;
  projectId: string;
  transaction: DatabaseTransaction;
  type: Type;
}

export const publishWebhookEvent = async <Type extends WebhookEventType>(
  params: PublishWebhookEventParams<Type>,
) => {
  const targets = await params.transaction
    .select({
      id: webhook.id,
      organization: { id: organization.id, slug: organization.slug },
      project: { id: project.id, name: project.name, slug: project.slug },
    })
    .from(webhook)
    .innerJoin(
      project,
      and(
        eq(project.id, params.projectId),
        eq(project.organizationId, webhook.organizationId),
        isNull(project.demo),
      ),
    )
    .innerJoin(organization, eq(organization.id, webhook.organizationId))
    .where(buildSubscriptionFilter([params.type]));
  const [scope] = targets;

  if (!scope) {
    return 0;
  }

  const now = params.now ?? new Date();

  return insertWebhookDeliveries({
    transaction: params.transaction,
    boss: params.boss,
    now,
    webhookIds: targets.map((target) => target.id),
    dedupeKey: params.dedupeKey,
    payload: {
      id: ulid(),
      type: params.type,
      timestamp: now.toISOString(),
      organization: scope.organization,
      project: scope.project,
      data: params.data,
    },
  });
};
