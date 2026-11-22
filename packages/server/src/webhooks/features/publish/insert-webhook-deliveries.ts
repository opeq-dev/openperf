import { sql } from "drizzle-orm";
import { fromDrizzle, type PgBoss } from "pg-boss";

import {
  type DatabaseTransaction,
  webhookDelivery,
  type WebhookPayload,
} from "../../../platform/postgres";
import { webhookQueues } from "../../libs/queue";
import type { DeliverWebhookJob } from "../../types";

interface InsertWebhookDeliveriesParams {
  boss: Pick<PgBoss, "insert">;
  dedupeKey: string;
  now: Date;
  payload: WebhookPayload;
  transaction: DatabaseTransaction;
  webhookIds: string[];
}

export const insertWebhookDeliveries = async (params: InsertWebhookDeliveriesParams) => {
  const deliveries = await params.transaction
    .insert(webhookDelivery)
    .values(
      params.webhookIds.map((webhookId) => ({
        webhookId,
        eventId: params.payload.id,
        eventType: params.payload.type,
        dedupeKey: params.dedupeKey,
        payload: params.payload,
        createdAt: params.now,
        updatedAt: params.now,
      })),
    )
    .onConflictDoNothing()
    .returning({ id: webhookDelivery.id });

  if (deliveries.length > 0) {
    await params.boss.insert(
      webhookQueues.deliver,
      deliveries.map((delivery) => ({
        data: { deliveryId: delivery.id } satisfies DeliverWebhookJob,
      })),
      { db: fromDrizzle(params.transaction, sql) },
    );
  }

  return deliveries.length;
};
